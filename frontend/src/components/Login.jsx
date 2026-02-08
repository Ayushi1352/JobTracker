import React, { useState } from 'react';
import { LogIn, Upload, Loader2, CheckCircle2, Sparkles, Target, BarChart3, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Login({ onLogin }) {
    const [email, setEmail] = useState('test@gmail.com');
    const [password, setPassword] = useState('test@123');
    const [isUploading, setIsUploading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();

        if (email && password) {
            if (!uploadSuccess) {
                setError('Please upload your resume first to activate AI features.');
                return;
            }
            onLogin({ email });
            localStorage.setItem('jobTrackerUser', JSON.stringify({ email }));
        } else {
            setError('Please enter both email and password.');
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setIsUploading(true);
            setError('');
            const formData = new FormData();
            formData.append('file', file);

            try {
                const response = await axios.post(`${API_URL}/api/resume`, formData);
                setUploadSuccess(true);
                setIsUploading(false);
            } catch (err) {
                console.error('Upload Error:', err);
                const errorMsg = err.response?.data?.error || 'Backend connection failed. Is the server running?';
                setError(errorMsg);
                setIsUploading(false);
            }
        }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white flex flex-col lg:flex-row overflow-hidden font-sans">
            <div className="lg:w-3/5 p-8 lg:p-24 flex flex-col justify-center relative">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
                    <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600 rounded-full blur-[120px]"></div>
                    <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-emerald-500 rounded-full blur-[100px]"></div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10"
                >
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8">
                        <Sparkles size={16} />
                        <span>Innovator Version 2.0 is live</span>
                    </div>

                    <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-6 bg-gradient-to-r from-white via-white to-slate-400 bg-clip-text text-transparent">
                        Hire Smarter with <br />
                        <span className="text-indigo-500 italic">AI Intelligence.</span>
                    </h1>

                    <p className="text-xl text-slate-400 max-w-xl mb-12">
                        Upload your resume once and let our AI agents find the perfect matches for your skills across millions of job listings.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-lg mt-12">
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                                <Target className="text-indigo-400" size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg mb-1">Smart Matching</h3>
                                <p className="text-sm text-slate-500">Instant skill gap analysis and match scoring.</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                                <BarChart3 className="text-emerald-400" size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg mb-1">Real-time Tracking</h3>
                                <p className="text-sm text-slate-500">Bento-style dashboard for your applications.</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="lg:w-2/5 p-4 lg:p-8 flex items-center justify-center bg-slate-900/40 border-l border-white/5 relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full max-w-md bg-white p-8 lg:p-12 rounded-[2.5rem] shadow-2xl relative"
                    >
                        <div className="text-center mb-10">
                            <div className="bg-slate-950 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <LogIn className="text-indigo-500" size={28} />
                            </div>
                            <h2 className="text-2xl font-black text-slate-900">Get Started</h2>
                            <p className="text-slate-500 mt-2">Unlock your career potential with AI</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Email</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                                        placeholder="test@gmail.com"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Password</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all font-mono"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <label className="block group cursor-pointer">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Resume Profile</span>
                                    <div className={`mt-2 flex flex-col items-center justify-center border-2 border-dashed ${uploadSuccess ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-100 bg-slate-50'} rounded-3xl p-8 transition-all group-hover:bg-slate-100/80`}>
                                        {isUploading ? (
                                            <Loader2 className="animate-spin text-indigo-600" size={32} />
                                        ) : uploadSuccess ? (
                                            <div className="flex flex-col items-center text-emerald-600">
                                                <div className="bg-emerald-100 p-2 rounded-full mb-2">
                                                    <CheckCircle2 size={24} />
                                                </div>
                                                <span className="text-sm font-bold">Profile Ready</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center text-slate-400">
                                                <Upload size={32} />
                                                <span className="text-sm mt-3 font-semibold">Upload Resume (PDF/TXT)</span>
                                            </div>
                                        )}
                                        <input type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
                                    </div>
                                </label>
                            </div>

                            {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 py-2 rounded-lg">{error}</p>}

                            <button
                                type="submit"
                                className="w-full bg-indigo-600 hover:bg-slate-900 text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-indigo-500/10 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center space-x-2"
                            >
                                <span>Sign In to Platform</span>
                                <LogIn size={20} />
                            </button>
                        </form>

                        <div className="mt-10 flex items-center justify-center space-x-2 text-slate-400 text-xs">
                            <ShieldCheck size={14} />
                            <span>Encrypted & Secure. Use test@gmail.com</span>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

export default Login;
