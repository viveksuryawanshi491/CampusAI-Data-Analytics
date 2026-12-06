import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles, Bot } from 'lucide-react';
import OpenAI from 'openai';

const FloatingChat = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Yo! I'm campusAI. Need quick exam help? I got you. 🚀", isBot: true }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const presetPrompts = [
        "Give important questions",
        "Make 1-day plan",
        "Explain simply"
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async (text) => {
        if (!text.trim()) return;

        setMessages(prev => [...prev, { text, isBot: false }]);
        setInput('');
        setIsTyping(true);

        const groqKey = import.meta.env.VITE_GROQ_API_KEY;

        try {
            if (groqKey) {
                const groq = new OpenAI({
                    apiKey: groqKey,
                    baseURL: "https://api.groq.com/openai/v1",
                    dangerouslyAllowBrowser: true
                });

                const completion = await groq.chat.completions.create({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { 
                            role: "system", 
                            content: "You are campusAI, a quick exam helper for engineering students. Keep responses VERY SHORT (2-4 sentences max). Be direct, exam-focused, and use bullet points. No fluff. Speak casually like a helpful senior." 
                        },
                        ...messages.slice(-6).map(m => ({
                            role: m.isBot ? "assistant" : "user",
                            content: m.text
                        })),
                        { role: "user", content: text }
                    ],
                    temperature: 0.7,
                    max_tokens: 200,
                });

                const reply = completion.choices[0]?.message?.content || "Hmm, couldn't generate a response. Try again!";
                setIsTyping(false);
                setMessages(prev => [...prev, { text: reply, isBot: true }]);
            } else {
                // Fallback mock responses
                setTimeout(() => {
                    setIsTyping(false);
                    let reply = "Here's a quick tip: Focus on repeated PYQs first, they have the highest chance of appearing again!";
                    if (text.toLowerCase().includes("important question")) {
                        reply = "🎯 Focus on:\n• OSI Model layers\n• TCP vs UDP comparison\n• Dijkstra's algorithm\nThese are most repeated in MU papers!";
                    } else if (text.toLowerCase().includes("1-day plan") || text.toLowerCase().includes("plan")) {
                        reply = "⚡ Emergency Plan:\n• 4hrs → Memorize diagrams & formulas\n• 4hrs → Solve top 10 PYQs\n• 4hrs → Review Smart Notes\nSkip theory. Focus on scoring!";
                    } else if (text.toLowerCase().includes("explain")) {
                        reply = "Sure! Give me a specific topic and I'll break it down simply. Like: 'Explain normalization' or 'Explain OSI model'.";
                    }
                    setMessages(prev => [...prev, { text: reply, isBot: true }]);
                }, 1200);
            }
        } catch (error) {
            setIsTyping(false);
            setMessages(prev => [...prev, { text: `Sorry, hit an error: ${error.message}. Try again!`, isBot: true }]);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="absolute bottom-20 right-0 w-80 md:w-96 rounded-2xl overflow-hidden flex flex-col h-[500px]"
                        style={{
                            background: 'rgba(10, 15, 30, 0.95)',
                            border: '1px solid rgba(139, 92, 246, 0.15)',
                            boxShadow: '0 0 40px rgba(0,0,0,0.5), 0 0 20px rgba(139, 92, 246, 0.05)',
                            backdropFilter: 'blur(20px)'
                        }}
                    >
                        {/* Header */}
                        <div className="p-4 flex justify-between items-center" style={{
                            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.3), rgba(6, 182, 212, 0.2))',
                            borderBottom: '1px solid rgba(139, 92, 246, 0.1)'
                        }}>
                            <div className="flex items-center gap-2 text-white">
                                <Bot className="w-6 h-6 text-violet-400" />
                                <div>
                                    <h3 className="font-bold text-sm">Survive AI</h3>
                                    <p className="text-xs text-violet-300/60">Online & Ready</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="text-white hover:bg-white/10 p-1 rounded-full transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar" style={{ background: 'rgba(5, 10, 24, 0.5)' }}>
                            {messages.map((msg, idx) => (
                                <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}
                                >
                                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm whitespace-pre-line ${
                                        msg.isBot 
                                            ? 'text-slate-200 rounded-tl-none' 
                                            : 'text-white rounded-tr-none'
                                    }`} style={msg.isBot ? {
                                        background: 'rgba(139, 92, 246, 0.08)',
                                        border: '1px solid rgba(139, 92, 246, 0.1)'
                                    } : {
                                        background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                                        boxShadow: '0 4px 15px rgba(139, 92, 246, 0.2)'
                                    }}>
                                        {msg.text}
                                    </div>
                                </motion.div>
                            ))}
                            
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="rounded-2xl rounded-tl-none p-3 flex gap-1.5" style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.1)' }}>
                                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-2 h-2 bg-violet-400 rounded-full" />
                                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-violet-400 rounded-full" />
                                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-violet-400 rounded-full" />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Presets */}
                        <div className="p-3 flex gap-2 overflow-x-auto hide-scrollbar whitespace-nowrap" style={{ borderTop: '1px solid rgba(139, 92, 246, 0.08)' }}>
                            {presetPrompts.map((prompt, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSend(prompt)}
                                    disabled={isTyping}
                                    className="text-slate-400 text-xs py-1.5 px-3 rounded-full transition-colors flex items-center gap-1 flex-shrink-0 disabled:opacity-50"
                                    style={{ background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.1)' }}
                                >
                                    <Sparkles className="w-3 h-3 text-violet-400" /> {prompt}
                                </button>
                            ))}
                        </div>

                        {/* Input */}
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                            className="p-3 flex gap-2"
                            style={{ borderTop: '1px solid rgba(139, 92, 246, 0.08)' }}
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask AI..."
                                disabled={isTyping}
                                className="flex-1 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 disabled:opacity-50"
                                style={{ background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.1)' }}
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isTyping}
                                className="text-white w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-30"
                                style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', boxShadow: '0 0 10px rgba(139, 92, 246, 0.2)' }}
                            >
                                <Send className="w-4 h-4 ml-0.5" />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 rounded-full flex items-center justify-center text-white relative z-50"
                style={{
                    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                    boxShadow: '0 0 25px rgba(139, 92, 246, 0.4)',
                    border: '2px solid rgba(255,255,255,0.1)'
                }}
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full animate-pulse" style={{ background: '#7c3aed', border: '2px solid #050a18' }} />
                )}
            </motion.button>
        </div>
    );
};

export default FloatingChat;
