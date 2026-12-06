import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, FileText, LayoutDashboard, Compass, AlertTriangle, LogOut, Sun, Moon, Zap, X, MessageCircleQuestion, BarChart3, LineChart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Sidebar = ({ activeTab, onTabChange, onLogout, isOpen, onClose }) => {
    const { theme, toggleTheme } = useTheme();

    const menuItems = [
        { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
        { id: 'pyqs', label: 'PYQs', icon: FileText },
        { id: 'notes', label: 'Smart Notes', icon: BookOpen },
        { id: 'strategy', label: 'Strategy', icon: Compass },
        { id: 'doubts', label: 'Doubt Solver', icon: MessageCircleQuestion },
        { id: 'tracker', label: 'Study Tracker', icon: BarChart3 },
        { id: 'analytics', label: 'Analytics Report', icon: LineChart },
        { type: 'divider' },
        { id: 'emergency', label: 'Emergency Mode', icon: AlertTriangle, isAlert: true },
    ];

    return (
        <>
            {/* Mobile overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/70 backdrop-blur-md z-[55] lg:hidden"
                    />
                )}
            </AnimatePresence>

            <div 
                className={`w-64 h-screen fixed lg:sticky left-0 top-0 flex flex-col z-[60] transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
                style={{
                    background: 'linear-gradient(180deg, rgba(10, 15, 30, 0.95), rgba(5, 10, 24, 0.98))',
                    borderRight: '1px solid rgba(139, 92, 246, 0.1)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '4px 0 30px rgba(0, 0, 0, 0.3)'
                }}
            >
                {/* Brand & Close */}
                <div className="p-6 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(139, 92, 246, 0.08)' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center relative" style={{
                            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                            boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)'
                        }}>
                            <Zap className="w-5 h-5 text-white" fill="currentColor" />
                        </div>
                        <span className="font-black text-lg tracking-tight" style={{
                            background: 'linear-gradient(135deg, #c4b5fd, #67e8f9)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>campusAI</span>
                    </div>
                    <button onClick={onClose} className="lg:hidden p-1 text-slate-500 hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto custom-scrollbar">
                    {menuItems.map((item, idx) => (
                        item.type === 'divider' ? (
                            <div key={idx} className="h-px my-3 mx-3" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.15), transparent)' }}></div>
                        ) : (
                            <button
                                key={item.id}
                                onClick={() => { onTabChange(item.id); if(window.innerWidth < 1024) onClose(); }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden group ${
                                    activeTab === item.id
                                        ? 'text-white'
                                        : item.isAlert 
                                            ? 'text-orange-400/80 hover:text-orange-300 hover:bg-orange-500/5' 
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                                }`}
                                style={activeTab === item.id ? {
                                    background: item.isAlert 
                                        ? 'linear-gradient(135deg, rgba(234, 88, 12, 0.2), rgba(239, 68, 68, 0.15))'
                                        : 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(6, 182, 212, 0.1))',
                                    border: item.isAlert 
                                        ? '1px solid rgba(234, 88, 12, 0.2)'
                                        : '1px solid rgba(139, 92, 246, 0.15)',
                                    boxShadow: item.isAlert
                                        ? '0 0 20px rgba(234, 88, 12, 0.1)'
                                        : '0 0 20px rgba(139, 92, 246, 0.08)'
                                } : { border: '1px solid transparent' }}
                            >
                                {/* Active indicator line */}
                                {activeTab === item.id && !item.isAlert && (
                                    <div className="absolute left-0 top-[20%] bottom-[20%] w-[2px] rounded-full" style={{
                                        background: 'linear-gradient(180deg, #7c3aed, #06b6d4)',
                                        boxShadow: '0 0 8px rgba(139, 92, 246, 0.5)'
                                    }} />
                                )}
                                <item.icon className={`w-[18px] h-[18px] relative z-10 transition-colors ${
                                    activeTab === item.id 
                                        ? (item.isAlert ? 'text-orange-400' : 'text-violet-400') 
                                        : ''
                                }`} />
                                <span className={`font-semibold text-sm relative z-10 ${
                                    activeTab === item.id && !item.isAlert ? 'text-violet-200' : ''
                                }`}>{item.label}</span>
                            </button>
                        )
                    ))}
                </nav>

                {/* Bottom Section */}
                <div className="p-4" style={{ borderTop: '1px solid rgba(139, 92, 246, 0.08)' }}>
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="w-full flex items-center justify-between px-4 py-2.5 mb-3 rounded-xl transition-all"
                        style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(139, 92, 246, 0.08)',
                        }}
                    >
                        <span className="text-sm font-medium flex items-center gap-2 text-slate-400">
                            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-400" />}
                            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                        </span>
                    </button>

                    {/* User */}
                    <div className="flex items-center gap-3 px-3 py-3 rounded-xl mb-3" style={{
                        background: 'rgba(139, 92, 246, 0.05)',
                        border: '1px solid rgba(139, 92, 246, 0.08)',
                    }}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black" style={{
                            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                            boxShadow: '0 0 12px rgba(139, 92, 246, 0.2)'
                        }}>
                            S
                        </div>
                        <div>
                            <h5 className="font-bold text-sm text-white">Student</h5>
                            <p className="text-[10px] font-bold uppercase tracking-widest" style={{
                                background: 'linear-gradient(90deg, #a78bfa, #67e8f9)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>SURVIVOR</p>
                        </div>
                    </div>

                    <button
                        onClick={onLogout}
                        className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-400 transition-colors px-3 py-1.5 w-full"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
