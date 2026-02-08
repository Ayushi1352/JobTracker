import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, User, Sparkles, Zap, BrainCircuit, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function AIAssistant({ isOpen, onClose }) {
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Protocol initialized. I am your AI Career Strategist. I can navigate job markets, simulate matches, or optimize your search parameters. What is our first objective?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await axios.post(`${API_URL}/api/chat`, { message: input });
            const aiMsg = { role: 'ai', text: response.data.reply };
            setMessages(prev => [...prev, aiMsg]);

            if (response.data.filters && Object.keys(response.data.filters).length > 0) {
                window.dispatchEvent(new CustomEvent('updateFilters', { detail: response.data.filters }));
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'ai', text: 'Strategic error: Failed to connect to core systems.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex justify-end pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        className="w-full sm:w-[450px] h-full bg-[#020617] shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col pointer-events-auto border-l border-white/10"
                    >
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-slate-950">
                            <div className="flex items-center space-x-4">
                                <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-500/20">
                                    <BrainCircuit className="text-white" size={24} />
                                </div>
                                <div>
                                    <h3 className="font-black text-white tracking-tight uppercase text-xs">AI Strategist</h3>
                                    <div className="flex items-center mt-1">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></div>
                                        <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">System Online</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all">
                                <X size={20} />
                            </button>
                        </div>

                        <div
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar scroll-smooth"
                        >
                            {messages.map((msg, i) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={i}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                        <div className={`flex items-center space-x-2 mb-2 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                            <div className={`h-6 w-6 rounded-lg flex items-center justify-center ${msg.role === 'ai' ? 'bg-indigo-600/20 text-indigo-400' : 'bg-slate-800 text-slate-400'}`}>
                                                {msg.role === 'ai' ? <Sparkles size={12} /> : <User size={12} />}
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                {msg.role === 'ai' ? 'Oracle' : 'Analyst'}
                                            </span>
                                        </div>
                                        <div className={`p-5 rounded-[1.5rem] text-sm leading-relaxed font-medium ${msg.role === 'ai'
                                            ? 'bg-white/5 text-slate-200 border border-white/5 shadow-xl'
                                            : 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/10'
                                            }`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="flex space-x-2 p-4 bg-white/5 rounded-2xl items-center">
                                        <div className="flex space-x-1">
                                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-75"></div>
                                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-150"></div>
                                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-300"></div>
                                        </div>
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Processing Query</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-6 bg-slate-950 border-t border-white/5">
                            <div className="relative group">
                                <div className="absolute inset-0 bg-indigo-600/10 blur-xl group-focus-within:bg-indigo-600/20 transition-all rounded-full" />
                                <div className="relative flex items-center space-x-3 bg-[#0a0f1e] border-none rounded-[2rem] px-6 py-4 transition-all">
                                    <input
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                        placeholder="Type command or query..."
                                        className="flex-1 bg-transparent border-none focus:outline-none text-white text-sm placeholder:text-slate-600 py-1"
                                    />
                                    <div className="flex items-center space-x-1">
                                        <button className="p-2 text-slate-500 hover:text-indigo-400 transition-colors">
                                            <Mic size={18} />
                                        </button>
                                        <button
                                            onClick={handleSend}
                                            disabled={!input.trim() || isLoading}
                                            className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 transition-all shadow-xl shadow-indigo-500/20 active:scale-90"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center justify-center mt-6 space-x-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
                                <span>End-to-end Encrypted</span>
                                <span className="text-indigo-500">v4.0.2-Innovator</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

export default AIAssistant;
