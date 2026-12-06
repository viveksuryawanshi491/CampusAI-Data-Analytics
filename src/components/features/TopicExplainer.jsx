import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, BookOpen, AlertCircle, StopCircle, ArrowRight, SendHorizontal, Brain, Calculator, FileQuestion, CalendarPlus, Trophy } from 'lucide-react';
import OpenAI from "openai";
import { academicData } from '../../data/academicData';

const TopicExplainer = ({ onTabChange }) => {
    const [query, setQuery] = useState('');
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isHighProbability, setIsHighProbability] = useState(false);

    // API Key State
    const [apiKey, setApiKey] = useState(() => localStorage.getItem('openai_api_key') || '');
    const [showKeyInput, setShowKeyInput] = useState(() => {
        const key = localStorage.getItem('openai_api_key') || '';
        return !key;
    });
    const [tempKey, setTempKey] = useState('');

    // Check if the query is a high probability topic
    useEffect(() => {
        if (!query.trim()) {
            setIsHighProbability(false);
            return;
        }

        const checkProbability = () => {
            const lowerQuery = query.toLowerCase();
            let found = false;

            // Search deeply in academicData
            Object.values(academicData.subjects).forEach(branches => {
                Object.values(branches).forEach(years => {
                    Object.values(years).forEach(semesters => {
                        Object.values(semesters).forEach(subjects => {
                            // Check Questions
                            if (subjects.questions?.some(q => q.toLowerCase().includes(lowerQuery))) found = true;
                            // Check Concepts
                            if (subjects.concepts?.some(c => c.title.toLowerCase().includes(lowerQuery) || c.desc.toLowerCase().includes(lowerQuery))) found = true;
                        });
                    });
                });
            });
            setIsHighProbability(found);
        };

        const timeout = setTimeout(checkProbability, 500);
        return () => clearTimeout(timeout);
    }, [query]);

    const handleSaveKey = (e) => {
        e.preventDefault();
        if (tempKey.length > 20) {
            localStorage.setItem('openai_api_key', tempKey);
            setApiKey(tempKey);
            setShowKeyInput(false);
        } else {
            alert('Please enter a valid API Key');
        }
    };

    const clearKey = () => {
        localStorage.removeItem('openai_api_key');
        setApiKey('');
        setShowKeyInput(true);
        setResponse(null);
    };

    const handleExplain = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        if (!apiKey) {
            setShowKeyInput(true);
            return;
        }

        setLoading(true);
        setError(null);
        setResponse({ text: '' }); // Start empty for streaming

        // Detect OpenRouter Key
        const isOpenRouter = apiKey.startsWith('sk-or-v1');
        const baseURL = isOpenRouter ? "https://openrouter.ai/api/v1" : undefined;
        const model = isOpenRouter ? "deepseek/deepseek-r1:free" : "gpt-4o";

        // Initialize OpenAI with the user's key
        const openai = new OpenAI({
            apiKey: apiKey,
            baseURL: baseURL,
            dangerouslyAllowBrowser: true,
            defaultHeaders: isOpenRouter ? {
                "HTTP-Referer": window.location.origin, // OpenRouter requirement
                "X-Title": "CampusNotes AI"
            } : {}
        });

        const systemPrompt = `You are CampusNotes AI, a Topic Explainer Agent for Vishwanatan College students. 
        Your goal is to provide accurate, syllabus-aligned explanations suitable for semester exams.
        
        Strictly follow this response structure:
        ### Definition
        [A concise, clear definition]

        ### Key Points
        [Bullet points of critical information]

        ### Important Formulas / Facts
        [Relevant formulas, equations, or key facts if applicable]

        ### Common Exam Questions
        [List 2-3 potential exam questions related to this topic]

        Avoid unnecessary theory. Keep it exam-focused. If the topic is ambiguous, ask for clarification.
        `;

        try {
            const stream = await openai.chat.completions.create({
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: `Explain: "${query}"` }
                ],
                model: model,
                stream: true,
            });

            let fullText = "";
            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || "";
                fullText += content;
                setResponse({ text: fullText });
            }

        } catch (err) {
            console.error("OpenAI Error:", err);

            let errorMessage = "Connection failed.";
            if (err.message.includes('401')) {
                errorMessage = "Invalid API Key. Please update your key.";
                // Optional: Force re-entry
                // clearKey(); 
            }
            else if (err.message.includes('429')) errorMessage = "Rate limit exceeded.";
            else if (err.message.includes('404')) errorMessage = "Model not available.";

            setError(errorMessage);

            // Mock/Fallback Response
            if (loading) {
                if (isHighProbability) {
                    setResponse({
                        text: `### Definition
**${query}** is a fundamental concept in the syllabus.

### Key Points
- Critical for understanding advanced topics.
- Frequently tested in semester exams.
- Involves core principles of the subject.

### Important Formulas / Facts
- **Key Concept:** related to ${query}.
- **Relevance:** High.

### Common Exam Questions
- Define ${query} and explain its significance.
- Differentiate between ${query} and related concepts.

*(Simulated response due to: ${errorMessage})*`
                    });
                } else {
                    setResponse({
                        text: "This topic could not be found clearly. Please try a more specific keyword."
                    });
                }
            }
        } finally {
            setLoading(false);
        }
    };

    if (showKeyInput) {
        return (
            <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] max-w-2xl mx-auto px-4">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full text-center transition-colors">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Sparkles className="w-8 h-8" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Setup CampusNotes AI</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-8">
                        To enable the AI Topic Explainer, please enter your OpenAI API Key.<br />
                        <span className="text-xs text-slate-400 dark:text-slate-500">Your key is stored locally in your browser and never sent to our servers.</span>
                    </p>

                    <form onSubmit={handleSaveKey} className="space-y-4">
                        <div className="relative">
                            <input
                                type="password"
                                value={tempKey}
                                onChange={(e) => setTempKey(e.target.value)}
                                placeholder="sk-..."
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 text-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all pl-12 text-slate-800 dark:text-slate-200"
                                autoFocus
                            />
                            <div className="absolute left-4 top-3.5 text-slate-400">
                                <Search className="w-5 h-5" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={!tempKey.trim()}
                            className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Start Learning
                        </button>
                    </form>
                    <div className="mt-6">
                        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="text-sm text-blue-500 hover:underline">
                            Get your API Key here →
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto relative">
            <div className="absolute top-0 right-0 z-10 p-2">
                <button onClick={clearKey} className="text-xs text-slate-400 hover:text-red-500 underline">
                    Reset API Key
                </button>
            </div>

            {/* Chat Area - Scrollable */}
            <div className="flex-1 overflow-y-auto pb-48 custom-scrollbar px-2">
                {!response && (
                    <div className="mt-12 space-y-8 animate-fade-in px-4">
                        <div className="space-y-2">
                            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-400">
                                CampusNotes AI
                            </h1>
                            <h2 className="text-4xl font-bold text-slate-300 dark:text-slate-600">
                                Exam-focused explanations.
                            </h2>
                        </div>

                        {/* Suggestion Chips */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                            {[
                                { icon: "🧠", text: "Explain Neural Networks" },
                                { icon: "🏗️", text: "What is Normalization?" },
                                { icon: "⚡", text: "Heisenberg's Uncertainty Principle" },
                                { icon: "🔄", text: "Process vs Thread" }
                            ].map((chip, i) => (
                                <button
                                    key={i}
                                    onClick={() => setQuery(chip.text)}
                                    className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-md rounded-xl text-left transition-all group flex items-center gap-3"
                                >
                                    <span className="text-2xl group-hover:scale-110 transition-transform">{chip.icon}</span>
                                    <span className="text-lg font-medium text-slate-700 dark:text-slate-300">{chip.text}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* AI Response Display */}
                <AnimatePresence>
                    {response && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-xl border border-slate-100 dark:border-slate-800 mt-4 mx-2"
                        >
                            <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200 dark:shadow-none">
                                        <Sparkles className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <span className="font-bold text-slate-800 dark:text-white text-lg block">Explanation</span>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">AI Powered Studio</span>
                                    </div>
                                </div>
                                {isHighProbability && (
                                    <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-full border border-amber-200 dark:border-amber-800 shadow-sm animate-pulse">
                                        <Trophy className="w-4 h-4" />
                                        <span className="text-xs font-bold uppercase tracking-wide">High Exam Probability</span>
                                    </div>
                                )}
                            </div>

                            <div className="prose prose-lg prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed">
                                {response.text.split('\n').map((line, i) => {
                                    if (line.startsWith('###')) return <h3 key={i} className="text-xl font-bold text-slate-800 dark:text-white mt-8 mb-4 flex items-center gap-2"><div className="w-1 h-6 bg-emerald-500 rounded-full"></div>{line.replace(/#/g, '')}</h3>
                                    if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} className="block mt-4 mb-2 text-slate-900 dark:text-white font-bold bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border-l-4 border-slate-300 dark:border-slate-600">{line.replace(/\*\*/g, '')}</strong>
                                    if (line.trim().startsWith('- ')) return <li key={i} className="ml-4 mb-2 marker:text-emerald-500 pl-2 list-disc">{line.replace(/^- /, '')}</li>
                                    return <p key={i} className="mb-4">{line}</p>
                                })}
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                                <button
                                    onClick={() => onTabChange && onTabChange('papers')}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl font-semibold transition-colors border border-blue-200 dark:border-blue-800"
                                >
                                    <FileQuestion className="w-5 h-5" />
                                    Solve Questions
                                </button>
                                <button
                                    onClick={() => onTabChange && onTabChange('exam')}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded-xl font-semibold transition-colors border border-purple-200 dark:border-purple-800"
                                >
                                    <Brain className="w-5 h-5" />
                                    Predicted Questions
                                </button>
                                <button
                                    onClick={() => onTabChange && onTabChange('planner')}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-xl font-semibold transition-colors border border-emerald-200 dark:border-emerald-800"
                                >
                                    <CalendarPlus className="w-5 h-5" />
                                    Add to Planner
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="h-4"></div>
            </div>

            {/* Input Area (Sticky Bottom) */}
            <div className="absolute bottom-0 left-0 w-full bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl pt-4 pb-8 px-4 border-t border-slate-100 dark:border-slate-800 transition-colors">
                <form onSubmit={handleExplain} className="relative max-w-4xl mx-auto">
                    <div className={`relative flex items-center transition-all duration-300 ${loading ? 'opacity-80' : 'opacity-100'}`}>
                        <div className="absolute left-4 text-slate-400">
                            <Search className="w-6 h-6" />
                        </div>
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search any topic, chapter, or concept..."
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-14 pr-32 text-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all shadow-sm"
                        />

                        <div className="absolute right-3 flex items-center gap-2">
                            <button
                                type="submit"
                                disabled={!query.trim() || loading}
                                className={`p-3 rounded-xl transition-all flex items-center gap-2 font-semibold ${query.trim()
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200 transform hover:-translate-y-1'
                                    : 'bg-transparent text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                    }`}
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Explain</span>
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                    {isHighProbability && query.trim() && (
                        <div className="absolute -top-8 left-4 flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider animate-bounce">
                            <Trophy className="w-4 h-4" /> High Exam Probability Topic
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default TopicExplainer;
