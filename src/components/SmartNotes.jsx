import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, FileText, CheckCircle, Search, Target, Zap, Copy, RefreshCw, X, Sparkles, Box, Maximize2, Minimize2, Layers, Image as ImageIcon } from 'lucide-react';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const SmartNotes = () => {
    const [topic, setTopic] = useState('');
    const [generatedNotes, setGeneratedNotes] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [hasGenerated, setHasGenerated] = useState(false);
    const resultRef = useRef(null);

    // 3D Diagram States
    const [isGeneratingDiagram, setIsGeneratingDiagram] = useState(false);
    const [diagramData, setDiagramData] = useState(null);
    const [isDiagramExpanded, setIsDiagramExpanded] = useState(false);

    const generateNotes = async (searchTopic) => {
        const queryTopic = searchTopic || topic;
        if (!queryTopic.trim()) return;

        setIsGenerating(true);
        setHasGenerated(true);
        setGeneratedNotes('');

        const groqKey = import.meta.env.VITE_GROQ_API_KEY;
        const openAIKey = import.meta.env.VITE_OPENAI_API_KEY;
        const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

        const systemPrompt = `You are campusAI, a specialized exam answer generator for engineering students.

Rules:
1. Do NOT use stars (*), dashes (-), markdown, hashtags (#), or special symbols.
2. Do NOT use tables unless explicitly required by the question.
3. Use simple headings in CAPITAL LETTERS followed by a blank line.
4. Write in clear paragraphs and numbered points (1. 2. 3.).
5. Keep the answer concise and easy to write in exams.
6. Include definitions, key points, and formulas if needed.
7. Highlight important terms using CAPITAL LETTERS instead of bold/italic symbols.
8. If a diagram is needed, provide a simple labeled text diagram using plain characters.
9. Use blank lines between sections for clean spacing.

Format every answer like this:

TOPIC NAME

Definition (2-3 clear lines explaining the concept)

KEY POINTS

1. First important point explained clearly
2. Second important point with example if needed
3. Third point and so on

FORMULA (if applicable)

Formula Name = Expression
Where: variable explanations

CONCLUSION

A short 1-2 line summary for exam writing.

Goal: Provide a neat, readable, and high-scoring exam answer without any messy formatting. The student should be able to copy this directly into their answer sheet.`;

        const userPrompt = `Generate a clean, neat, and exam-oriented answer for the topic: "${queryTopic}". Follow the exact format rules. No markdown symbols at all.`;

        try {
            if (groqKey) {
                try {
                    const groq = new OpenAI({ apiKey: groqKey, baseURL: "https://api.groq.com/openai/v1", dangerouslyAllowBrowser: true });
                    const stream = await groq.chat.completions.create({
                        model: "llama-3.3-70b-versatile",
                        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
                        stream: true,
                    });
                    let text = '';
                    for await (const chunk of stream) {
                        text += chunk.choices[0]?.delta?.content || "";
                        setGeneratedNotes(text);
                        if (resultRef.current) resultRef.current.scrollTop = resultRef.current.scrollHeight;
                    }
                    return;
                } catch (e) { console.warn("Groq failed in Notes:", e.message); }
            }

            if (openAIKey) {
                try {
                    const openai = new OpenAI({ apiKey: openAIKey, dangerouslyAllowBrowser: true });
                    const stream = await openai.chat.completions.create({
                        model: "gpt-4o-mini",
                        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
                        stream: true,
                    });
                    let text = '';
                    for await (const chunk of stream) {
                        text += chunk.choices[0]?.delta?.content || "";
                        setGeneratedNotes(text);
                        if (resultRef.current) resultRef.current.scrollTop = resultRef.current.scrollHeight;
                    }
                    return;
                } catch (e) { console.warn("OpenAI failed in Notes:", e.message); }
            }

            if (geminiKey) {
                const genAI = new GoogleGenerativeAI(geminiKey);
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });
                const result = await model.generateContentStream([systemPrompt, userPrompt].join("\n\n"));
                let text = '';
                for await (const chunk of result.stream) {
                    text += chunk.text();
                    setGeneratedNotes(text);
                    if (resultRef.current) resultRef.current.scrollTop = resultRef.current.scrollHeight;
                }
                return;
            }

            throw new Error("No active AI provider found.");
        } catch (error) {
            setGeneratedNotes(`Generation Error\n\nCould not generate notes. Details: ${error.message}\n\nPlease check your API keys in the .env file.`);
        } finally {
            setIsGenerating(false);
        }
    };

    const generateDiagram = async () => {
        if (!topic.trim()) return;

        setIsGeneratingDiagram(true);
        setDiagramData(null);
        setHasGenerated(true);

        try {
            // Using the BuildPicoApps Image Generation API provided by the user
            const apiUrl = 'https://backend.buildpicoapps.com/aero/run/image-generation-api?pk=v1-Z0FBQUFBQnA3RjRob2Y2bUEyanFYSGxWd2NuRlo1aFpUQ2stNkYwLTh5NllnaWJnY2hIMk9Mb1hUMFhuYXdhTWhKOFlRaDdGdzVyS2hPa2Z1dFRjdzRGbkdOVWpQZ1JTSEE9PQ==';
            const prompt = `A highly detailed, visually appealing 3D isometric technical diagram explaining: ${topic}`;

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ prompt })
            });
            
            const data = await response.json();
            
            if (data.status === 'success' && data.imageUrl) {
                setDiagramData({ url: data.imageUrl, title: topic });
                // We keep isGeneratingDiagram true until the img element's onLoad triggers.
            } else {
                throw new Error("API returned an error or no image.");
            }
        } catch (error) {
            console.error("AI Image Error:", error);
            
            // Ultimate Fallback: Wikipedia Real Images
            try {
                const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&piprop=original&titles=${encodeURIComponent(topic)}&origin=*`;
                const wikiRes = await fetch(wikiUrl);
                const wikiData = await wikiRes.json();
                
                const pages = wikiData.query.pages;
                const pageId = Object.keys(pages)[0];
                
                if (pageId !== "-1" && pages[pageId].original) {
                    setDiagramData({ url: pages[pageId].original.source, title: topic });
                } else {
                    // Absolute fallback placeholder if both fail
                    setDiagramData({ url: `https://placehold.co/800x600/1e293b/cyan?text=${encodeURIComponent(topic)}+Diagram`, title: topic });
                    setIsGeneratingDiagram(false);
                }
            } catch (wikiError) {
                console.error("Wiki Fallback Error:", wikiError);
                setDiagramData({ url: `https://placehold.co/800x600/1e293b/cyan?text=Image+Not+Found`, title: topic });
                setIsGeneratingDiagram(false);
            }
        }
    };

    const copyToClipboard = () => navigator.clipboard.writeText(generatedNotes);

    const downloadNotes = () => {
        const blob = new Blob([generatedNotes], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${topic.replace(/\s+/g, '_')}_notes.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const layerColors = {
        blue: { grad: 'from-blue-500/80 to-blue-600/80', border: 'border-blue-400', dot: 'bg-blue-500' },
        green: { grad: 'from-emerald-500/80 to-emerald-600/80', border: 'border-emerald-400', dot: 'bg-emerald-500' },
        purple: { grad: 'from-violet-500/80 to-violet-600/80', border: 'border-violet-400', dot: 'bg-violet-500' },
        red: { grad: 'from-rose-500/80 to-rose-600/80', border: 'border-rose-400', dot: 'bg-rose-500' },
        orange: { grad: 'from-orange-500/80 to-orange-600/80', border: 'border-orange-400', dot: 'bg-orange-500' },
        cyan: { grad: 'from-cyan-500/80 to-cyan-600/80', border: 'border-cyan-400', dot: 'bg-cyan-500' },
    };

    // 3D Rendering Component
    const DiagramVisuals = ({ data, expanded }) => {
        if (!data || !data.layers) return null;
        
        return (
            <div className={`relative w-full ${expanded ? 'max-w-md mx-auto' : 'max-w-[200px] mx-auto mt-12'}`} style={{ perspective: '1200px' }}>
                <motion.div 
                    initial={{ rotateX: 60, rotateZ: -45, y: 50, scale: 0.8 }}
                    animate={{ rotateX: 60, rotateZ: -45, y: 0, scale: expanded ? 1.2 : 0.9 }}
                    transition={{ duration: 1, type: "spring", bounce: 0.4 }}
                    className={`relative w-full ${expanded ? 'h-64' : 'h-48'}`}
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    {data.layers.map((layer, idx) => {
                        const zOffset = (data.layers.length - idx) * (expanded ? 60 : 40);
                        const c = layerColors[layer.color] || layerColors.blue;
                        
                        return (
                            <motion.div 
                                key={idx}
                                initial={{ opacity: 0, z: zOffset + 100 }}
                                animate={{ opacity: 1, z: zOffset }}
                                transition={{ delay: idx * 0.15, duration: 0.8 }}
                                className={`absolute inset-0 bg-gradient-to-br ${c.grad} border-t border-l ${c.border} backdrop-blur-md rounded-xl flex items-center justify-center shadow-[20px_20px_40px_rgba(0,0,0,0.5)]`}
                                style={{ transform: `translateZ(${zOffset}px)` }}
                            >
                                <div className="text-center px-4" style={{ transform: 'rotateZ(45deg) rotateX(-60deg)' }}>
                                    <h4 className={`font-black text-white ${expanded ? 'text-xl' : 'text-sm'} drop-shadow-lg leading-tight`}>{layer.name}</h4>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto p-4 space-y-8 animate-in fade-in duration-500 pb-20 relative">
            {/* Header Area */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6 p-8 rounded-3xl relative overflow-hidden" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(139, 92, 246, 0.1)', boxShadow: '0 0 30px rgba(139, 92, 246, 0.03)' }}>
                <div className="absolute top-[-50%] left-[-10%] w-[50%] h-[150%] rounded-full blur-[100px] pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08), transparent)' }} />
                <div className="z-10 flex-1">
                    <h1 className="text-3xl font-extrabold text-white flex items-center gap-3 mb-2">
                        <FileText className="w-8 h-8 text-violet-400" />
                        Smart Notes
                    </h1>
                    <p className="text-slate-400">Instant AI revision notes and 3D architectural diagrams. Zero fluff.</p>
                </div>
                
                <div className="z-10 w-full xl:w-auto flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1 xl:w-72 group">
                        <Search className="absolute left-3.5 top-3.5 text-slate-500 w-5 h-5 pointer-events-none group-focus-within:text-purple-400 transition-colors" />
                        <input 
                            type="text" 
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && generateNotes()}
                            placeholder="Enter any engineering topic..." 
                            className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-2xl pl-11 pr-4 py-3.5 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all shadow-inner font-medium text-sm"
                        />
                    </div>
                    <button 
                        onClick={() => generateNotes()}
                        disabled={isGenerating || !topic.trim()}
                        className="disabled:opacity-50 text-white font-bold px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 group whitespace-nowrap"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" /> }
                        Generate Notes
                    </button>
                    <button 
                        onClick={generateDiagram}
                        disabled={isGeneratingDiagram || !topic.trim()}
                        className="disabled:opacity-50 text-white font-bold px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 group bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:border-cyan-500 whitespace-nowrap"
                    >
                        {isGeneratingDiagram ? <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" /> : <ImageIcon className="w-5 h-5 group-hover:-translate-y-1 transition-transform text-cyan-400" /> }
                        Generate AI Diagram
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Suggestions Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="font-bold text-slate-500 uppercase tracking-widest text-[10px] ml-2">Recommended for Revision</h3>
                    <div className="flex flex-wrap lg:flex-col gap-2">
                        {['Backpropagation in NN', 'Deadlock Prevention', 'TCP vs UDP', 'NP Hard vs NP Complete'].map((suggest, idx) => (
                            <button 
                                key={idx} 
                                onClick={() => { setTopic(suggest); generateNotes(suggest); }}
                                className="flex-1 lg:flex-none text-left px-4 py-3 bg-slate-800/20 border border-slate-800 rounded-xl hover:bg-slate-800/50 hover:border-slate-700 text-slate-400 hover:text-white transition-all text-xs font-bold flex items-center gap-2 group"
                            >
                                <Target className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
                                {suggest}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-3 flex flex-col xl:flex-row gap-6">
                    {/* Notes Section */}
                    <div className={`rounded-3xl flex flex-col overflow-hidden relative transition-all duration-500 min-h-[400px] ${diagramData || isGeneratingDiagram ? 'xl:w-1/2' : 'w-full'}`} style={{ background: 'rgba(5, 10, 24, 0.8)', border: '1px solid rgba(139, 92, 246, 0.1)', boxShadow: '0 0 20px rgba(0,0,0,0.3)' }}>
                        {!hasGenerated ? (
                            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.15)', boxShadow: '0 0 30px rgba(139, 92, 246, 0.05)' }}>
                                    <Zap className="w-10 h-10 text-violet-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-3">Ready to Start?</h2>
                                <p className="text-slate-500 max-w-sm text-sm">Enter a topic above to generate distilled study notes or 3D structural diagrams in seconds.</p>
                            </div>
                        ) : (
                            <>
                                <div className="px-6 py-4 bg-slate-900/50 flex justify-between items-center sticky top-0 z-20 backdrop-blur-md" style={{ borderBottom: '1px solid rgba(139, 92, 246, 0.08)' }}>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Notes</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={copyToClipboard} className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700" title="Copy Notes">
                                            <Copy className="w-4 h-4" />
                                        </button>
                                        <button onClick={downloadNotes} disabled={!generatedNotes || isGenerating} className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 disabled:opacity-50" title="Download Notes">
                                            <Download className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => {setHasGenerated(false); setDiagramData(null); setIsGeneratingDiagram(false);}} className="p-2 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-500/10 rounded-lg transition-colors border border-slate-700">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div ref={resultRef} className="flex-1 p-8 overflow-y-auto custom-scrollbar prose prose-invert prose-slate max-w-none">
                                    {generatedNotes ? (
                                        <div className="space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-700">
                                            {generatedNotes.split('\n').map((line, i) => {
                                                const trimmed = line.trim();
                                                if (!trimmed) return <div key={i} className="h-3" />;
                                                
                                                if (trimmed === trimmed.toUpperCase() && trimmed.length > 2 && trimmed.length < 60 && !/^\d/.test(trimmed) && !/[=+\-\/\\]/.test(trimmed)) {
                                                    return (
                                                        <h2 key={i} className="text-lg font-black text-violet-300 mt-6 mb-2 tracking-wide" style={{ textShadow: '0 0 20px rgba(139, 92, 246, 0.15)' }}>{trimmed}</h2>
                                                    );
                                                }
                                                
                                                if (/^\d+[\.\)]\s/.test(trimmed)) {
                                                    const num = trimmed.match(/^(\d+)/)[1];
                                                    const rest = trimmed.replace(/^\d+[\.\)]\s*/, '');
                                                    return (
                                                        <div key={i} className="flex gap-3 items-start mb-1.5 pl-1">
                                                            <span className="text-xs font-black text-violet-400 mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(139, 92, 246, 0.1)' }}>{num}</span>
                                                            <span className="text-slate-300 text-sm leading-relaxed flex-1">
                                                                {rest.split(/\b([A-Z]{2,})\b/).map((part, j) => 
                                                                    part === part.toUpperCase() && part.length >= 2 && /^[A-Z]+$/.test(part) ? <strong key={j} className="text-white font-bold">{part}</strong> : <span key={j}>{part}</span>
                                                                )}
                                                            </span>
                                                        </div>
                                                    );
                                                }
                                                
                                                if (trimmed.includes(' = ') || trimmed.startsWith('Where:') || trimmed.startsWith('where:')) {
                                                    return (
                                                        <p key={i} className="text-cyan-300 text-sm leading-relaxed mb-1 pl-2 font-mono" style={{ borderLeft: '2px solid rgba(6, 182, 212, 0.3)', paddingLeft: '12px' }}>{trimmed}</p>
                                                    );
                                                }
                                                
                                                return (
                                                    <p key={i} className="text-slate-400 text-sm leading-relaxed mb-1">
                                                        {trimmed.split(/\b([A-Z]{2,})\b/).map((part, j) => 
                                                            part === part.toUpperCase() && part.length >= 2 && /^[A-Z]+$/.test(part) ? <strong key={j} className="text-white font-semibold">{part}</strong> : <span key={j}>{part}</span>
                                                        )}
                                                    </p>
                                                );
                                            })}
                                        </div>
                                    ) : !isGenerating ? (
                                        <div className="h-full flex items-center justify-center opacity-50">
                                            <p className="text-slate-400 text-sm text-center">Notes not generated yet. Click "Generate Notes" or "Generate 3D Diagram".</p>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col gap-4">
                                            {[1,2,3,4,5].map(i => (
                                                <div key={i} className="h-4 bg-slate-800/50 rounded-full animate-pulse" style={{ width: `${Math.random() * 40 + 60}%` }} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Diagram Section */}
                    {(diagramData || isGeneratingDiagram) && (
                        <div className={`rounded-3xl flex flex-col overflow-hidden relative transition-all duration-500 bg-slate-900/80 border border-cyan-500/30 xl:w-1/2 min-h-[400px]`} style={{ boxShadow: '0 0 30px rgba(6, 182, 212, 0.1)' }}>
                            {isGeneratingDiagram && (
                                <div className="absolute inset-0 z-30 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center">
                                    <ImageIcon className="w-16 h-16 text-cyan-400 animate-pulse mb-6" style={{ filter: 'drop-shadow(0 0 20px rgba(6,182,212,0.5))' }} />
                                    <h2 className="text-xl font-bold text-white mb-2">Generating AI Diagram...</h2>
                                    <p className="text-slate-400 text-sm">Visualizing {topic} via generative AI models</p>
                                </div>
                            )}
                            
                            {diagramData && (
                                <>
                                    <div className="px-6 py-4 bg-slate-900/50 flex justify-between items-center sticky top-0 z-20 border-b border-cyan-500/20">
                                        <div className="flex items-center gap-3">
                                            <ImageIcon className="w-5 h-5 text-cyan-400" />
                                            <span className="font-bold text-white truncate max-w-[200px]">{diagramData.title}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => setIsDiagramExpanded(true)} className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700" title="Expand Diagram">
                                                <Maximize2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => {setDiagramData(null); setIsGeneratingDiagram(false);}} className="p-2 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-500/10 rounded-lg transition-colors border border-slate-700">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex-1 flex flex-col justify-center bg-slate-950 p-4">
                                        <div className="w-full h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-800 relative group flex items-center justify-center bg-slate-900">
                                            <img 
                                                src={diagramData.url} 
                                                alt={`AI Diagram of ${diagramData.title}`} 
                                                className="w-full h-full object-contain"
                                                onLoad={() => setIsGeneratingDiagram(false)}
                                                onError={(e) => {
                                                    setIsGeneratingDiagram(false);
                                                    e.target.src = 'https://placehold.co/800x600/1e293b/cyan?text=Image+Generation+Failed';
                                                }}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Expanded Diagram Modal */}
            <AnimatePresence>
                {isDiagramExpanded && diagramData && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-slate-950/90 backdrop-blur-md"
                    >
                        <motion.div 
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            className="bg-slate-900 border border-cyan-500/30 rounded-3xl w-full h-full max-w-6xl shadow-2xl flex flex-col overflow-hidden relative"
                        >
                            <div className="px-6 py-4 bg-slate-900/80 flex justify-between items-center border-b border-cyan-500/20 shadow-lg relative z-20">
                                <div className="flex items-center gap-3">
                                    <ImageIcon className="w-6 h-6 text-cyan-400" />
                                    <span className="font-bold text-white text-xl">{diagramData.title}</span>
                                </div>
                                <button onClick={() => setIsDiagramExpanded(false)} className="p-2.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700 shadow-sm">
                                    <Minimize2 className="w-5 h-5" />
                                </button>
                            </div>
                            
                            <div className="flex-1 flex items-center justify-center overflow-auto bg-slate-950 p-4">
                                <img 
                                    src={diagramData.url} 
                                    alt={`AI Diagram of ${diagramData.title}`} 
                                    className="max-w-full max-h-full object-contain rounded-xl border border-slate-800 shadow-2xl"
                                />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SmartNotes;
