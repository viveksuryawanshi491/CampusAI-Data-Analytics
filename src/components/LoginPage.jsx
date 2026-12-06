import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, ShieldAlert, Sparkles, Brain, BookOpen, Target, TrendingUp } from 'lucide-react';

const LoginPage = ({ onLogin }) => {
    const [loading, setLoading] = useState(false);

    const handleLogin = (e) => {
        if(e) e.preventDefault();
        setLoading(true);
        setTimeout(() => {
            onLogin();
        }, 800);
    };

    const features = [
        { icon: Brain, label: 'AI-Powered PYQs', color: 'text-violet-400' },
        { icon: BookOpen, label: 'Smart Notes', color: 'text-cyan-400' },
        { icon: Target, label: 'Exam Strategy', color: 'text-emerald-400' },
        { icon: TrendingUp, label: 'Progress Tracking', color: 'text-amber-400' },
    ];

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-sans" style={{ background: '#050a18' }}>
            {/* Animated Background Orbs */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <motion.div 
                    animate={{ scale: [1, 1.3, 1], x: [0, 30, 0], opacity: [0.2, 0.35, 0.2] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-[20%] -left-[15%] w-[50%] h-[50%] rounded-full blur-[120px]"
                    style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent 70%)' }}
                />
                <motion.div 
                    animate={{ scale: [1, 1.4, 1], x: [0, -20, 0], opacity: [0.15, 0.3, 0.15] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute -bottom-[20%] -right-[15%] w-[50%] h-[50%] rounded-full blur-[120px]"
                    style={{ background: 'radial-gradient(circle, rgba(6, 182, 212, 0.25), transparent 70%)' }}
                />
                <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 4 }}
                    className="absolute top-[40%] left-[30%] w-[30%] h-[30%] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(59, 130, 246, 0.2), transparent 70%)' }}
                />
                {/* Grid lines */}
                <div className="absolute inset-0 opacity-[0.03]" 
                    style={{ 
                        backgroundImage: 'linear-gradient(rgba(139,92,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.5) 1px, transparent 1px)',
                        backgroundSize: '80px 80px'
                    }} 
                />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-full max-w-lg mx-4"
            >
                {/* Card */}
                <div className="relative rounded-3xl overflow-hidden" style={{
                    background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.6))',
                    backdropFilter: 'blur(40px) saturate(180%)',
                    border: '1px solid rgba(139, 92, 246, 0.15)',
                    boxShadow: '0 0 0 1px rgba(139,92,246,0.05), 0 25px 60px rgba(0,0,0,0.5), 0 0 80px rgba(139,92,246,0.08)'
                }}>
                    {/* Top glow line */}
                    <div className="absolute top-0 left-[10%] right-[10%] h-px" style={{
                        background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.5), rgba(6, 182, 212, 0.5), transparent)'
                    }} />

                    <div className="p-10 md:p-12">
                        <div className="text-center mb-10">
                            {/* Logo */}
                            <motion.div 
                                whileHover={{ rotate: 15, scale: 1.1 }}
                                className="w-20 h-20 mx-auto flex items-center justify-center mb-6 relative"
                            >
                                <div className="absolute inset-0 rounded-2xl opacity-60" style={{
                                    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                                    filter: 'blur(15px)'
                                }} />
                                <div className="relative w-full h-full rounded-2xl flex items-center justify-center" style={{
                                    background: 'linear-gradient(135deg, #7c3aed, #2563eb, #06b6d4)',
                                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)'
                                }}>
                                    <Zap className="text-white w-10 h-10" fill="currentColor" />
                                </div>
                            </motion.div>

                            <h1 className="text-5xl font-black mb-3 tracking-tight" style={{
                                background: 'linear-gradient(135deg, #a78bfa, #67e8f9, #a78bfa)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundSize: '200% auto',
                            }}>
                                campusAI
                            </h1>
                            <h2 className="text-xl font-bold text-white/90 mb-3">
                                Pass Smart, Not Hard
                            </h2>
                            <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
                                AI-powered exam strategy using PYQs, smart notes, and tested patterns.
                            </p>
                        </div>

                        {/* Features row */}
                        <div className="grid grid-cols-4 gap-2 mb-8">
                            {features.map((f, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 + i * 0.1 }}
                                    className="text-center p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all"
                                >
                                    <f.icon className={`w-5 h-5 mx-auto mb-1.5 ${f.color}`} />
                                    <span className="text-[10px] text-slate-500 font-semibold">{f.label}</span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Login Button */}
                        <motion.button
                            whileHover={{ scale: 1.02, y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleLogin()}
                            disabled={loading}
                            className="w-full relative group overflow-hidden text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all"
                            style={{
                                background: 'linear-gradient(135deg, #7c3aed, #2563eb, #06b6d4)',
                                backgroundSize: '200% 200%',
                                animation: 'gradientShift 4s ease infinite',
                                boxShadow: '0 0 30px rgba(139, 92, 246, 0.3), 0 0 60px rgba(6, 182, 212, 0.1), inset 0 1px 0 rgba(255,255,255,0.15)',
                                border: '1px solid rgba(255,255,255,0.1)'
                            }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />
                            {loading ? (
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                    className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full"
                                />
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" />
                                    <span className="text-lg tracking-wide uppercase font-black">start</span>
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </motion.button>

                        <div className="mt-8 text-center flex items-center justify-center gap-2 text-xs text-slate-500">
                            <ShieldAlert className="w-3.5 h-3.5 text-violet-400/60" />
                            <span>Built for all engineering students</span>
                        </div>
                    </div>

                    {/* Bottom glow line */}
                    <div className="absolute bottom-0 left-[20%] right-[20%] h-px" style={{
                        background: 'linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.3), transparent)'
                    }} />
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
