import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, MapPin, Briefcase, Clock, Zap, CheckCircle, ExternalLink, Filter, TrendingUp, ChevronRight, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function JobFeed() {
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState({
        role: '',
        location: '',
        jobType: 'All',
        workMode: 'All',
        datePosted: 'Any time',
        matchScore: 'All'
    });
    const [showFilters, setShowFilters] = useState(false);
    const [applyingTo, setApplyingTo] = useState(null);
    const [pendingApply, setPendingApply] = useState(null);
    const [skills, setSkills] = useState([]);

    useEffect(() => {
        fetchJobs();
        const handleFilterUpdate = (e) => setFilters(prev => ({ ...prev, ...e.detail }));

        const handleFocus = () => {
            if (pendingApply) {
                setApplyingTo(pendingApply);
                setPendingApply(null);
            }
        };

        window.addEventListener('updateFilters', handleFilterUpdate);
        window.addEventListener('focus', handleFocus);
        return () => {
            window.removeEventListener('updateFilters', handleFilterUpdate);
            window.removeEventListener('focus', handleFocus);
        };
    }, [filters.role, filters.location, pendingApply]);

    const fetchJobs = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(`${API_URL}/api/jobs`, {
                params: { role: filters.role, location: filters.location }
            });
            setJobs(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApply = (job) => {
        window.open(job.redirect_url, '_blank');
        setPendingApply(job);
    };

    const trackApplication = async (status) => {
        if (status === 'Yes') {
            try {
                await axios.post(`${API_URL}/api/applications`, {
                    jobTitle: applyingTo.title,
                    company: applyingTo.company,
                    status: 'Applied'
                });
            } catch (err) { console.error(err); }
        }
        setApplyingTo(null);
    };

    const filteredJobs = jobs.filter(job => {
        if (filters.jobType !== 'All' && job.type !== filters.jobType) return false;
        if (filters.workMode !== 'All' && job.workMode !== filters.workMode) return false;
        if (filters.matchScore === 'High' && job.matchScore < 70) return false;
        if (filters.matchScore === 'Medium' && (job.matchScore < 40 || job.matchScore > 70)) return false;

        if (skills.length > 0) {
            const jobSkills = job.explanation?.skills || [];
            if (!skills.some(s => jobSkills.includes(s))) return false;
        }

        return true;
    });

    const bestMatches = [...jobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 6);

    const getScoreStyles = (score) => {
        if (score >= 70) return 'text-emerald-600 bg-emerald-50 border-emerald-100 ring-emerald-500/20';
        if (score >= 40) return 'text-amber-600 bg-amber-50 border-amber-100 ring-amber-500/20';
        return 'text-slate-600 bg-slate-50 border-slate-100 ring-slate-500/20';
    };

    return (
        <div className="space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Discover Opportunities</h1>
                    <p className="text-slate-500 font-medium">AI-curated matches based on your unique profile.</p>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="flex bg-white rounded-2xl shadow-sm border border-slate-200/60 p-1.5 w-full max-w-xl">
                        <div className="flex-1 relative border-r border-slate-100">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search roles..."
                                className="w-full pl-11 pr-4 py-2.5 bg-transparent border-none text-sm focus:ring-0"
                                value={filters.role}
                                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                            />
                        </div>
                        <div className="flex-1 relative hidden md:block">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Anywhere..."
                                className="w-full pl-11 pr-4 py-2.5 bg-transparent border-none text-sm focus:ring-0"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`p-2.5 rounded-xl transition-all ${showFilters ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            <SlidersHorizontal size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 grid grid-cols-2 lg:grid-cols-4 gap-8">
                            <div className="col-span-2 lg:col-span-1 space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block px-1">Skills</label>
                                <div className="flex flex-wrap gap-2 p-2 bg-slate-50 rounded-[1.25rem] border border-slate-100 min-h-[44px]">
                                    {['React', 'Node.js', 'Python', 'TypeScript', 'UI Design'].map(skill => (
                                        <button
                                            key={skill}
                                            onClick={() => setSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill])}
                                            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all ${skills.includes(skill) ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 border border-slate-100 opacity-60'}`}
                                        >
                                            {skill}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {[
                                { label: 'Job Type', options: ['All', 'Full-time', 'Part-time', 'Contract', 'Internship'], key: 'jobType' },
                                { label: 'Match Score', options: ['All', 'High (>70%)', 'Medium (40-70%)'], key: 'matchScore' },
                                { label: 'Date Posted', options: ['Any time', 'Last 24 hours', 'Last week', 'Last month'], key: 'datePosted' },
                                { label: 'Work Mode', options: ['All', 'Remote', 'Hybrid', 'On-site'], key: 'workMode' }
                            ].map((f) => (
                                <div key={f.label} className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block px-1">{f.label}</label>
                                    <select
                                        className="w-full bg-slate-50 border-none rounded-[1.25rem] px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/10"
                                        value={filters[f.key]}
                                        onChange={(e) => setFilters({ ...filters, [f.key]: e.target.value })}
                                    >
                                        {f.options.map(opt => <option key={opt}>{opt}</option>)}
                                    </select>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {bestMatches.length > 0 && (
                <section>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100">
                            <Zap size={20} />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Featured for You</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {isLoading ? (
                            Array(3).fill(0).map((_, i) => <div key={i} className="h-64 bg-white animate-pulse rounded-[2.5rem] border border-slate-100" />)
                        ) : (
                            bestMatches.map((job, idx) => (
                                <motion.div
                                    key={job.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="premium-card p-8 group relative overflow-hidden flex flex-col h-full bg-gradient-to-br from-white to-indigo-50/30"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="h-14 w-14 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center font-black text-indigo-600 text-xl overflow-hidden">
                                            {job.company.charAt(0)}
                                        </div>
                                        <div className={`flex items-center px-4 py-2 rounded-2xl text-xs font-black ring-1 ${getScoreStyles(job.matchScore)}`}>
                                            {job.matchScore}% Match
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-lg font-black text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                        <p className="text-sm font-bold text-slate-500 mt-1">{job.company}</p>

                                        <div className="flex flex-wrap gap-2 mt-6">
                                            {job.explanation?.skills?.slice(0, 3).map(skill => (
                                                <span key={skill} className="px-3 py-1 bg-white border border-slate-100 rounded-lg text-[10px] font-black text-slate-600 uppercase tracking-wider">{skill}</span>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleApply(job)}
                                        className="mt-8 w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] flex items-center justify-center space-x-2 group/btn hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
                                    >
                                        <span>Quick Apply</span>
                                        <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </motion.div>
                            ))
                        )}
                    </div>
                </section>
            )}

            <section className="pt-8">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Recent Opportunities</h2>
                    <div className="text-sm font-bold text-slate-400 bg-slate-100 px-4 py-1.5 rounded-full">{filteredJobs.length} results</div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {isLoading ? (
                        Array(5).fill(0).map((_, i) => <div key={i} className="h-32 bg-white animate-pulse rounded-3xl border border-slate-100" />)
                    ) : (
                        filteredJobs.map((job, idx) => (
                            <motion.div
                                key={job.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-white p-6 rounded-3xl border border-slate-200/50 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group flex flex-col md:flex-row items-center gap-6"
                            >
                                <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 font-bold shrink-0 border border-slate-100 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                    {job.company.charAt(0)}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <h3 className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors text-lg truncate pr-10">{job.title}</h3>
                                            <div className="flex items-center space-x-4 mt-2 text-sm font-bold">
                                                <span className="text-slate-600">{job.company}</span>
                                                <span className="flex items-center text-slate-400"><MapPin size={14} className="mr-1" /> {job.location}</span>
                                                <span className="text-indigo-500">{job.type}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className={`px-4 py-2 rounded-xl text-xs font-black ring-1 ${getScoreStyles(job.matchScore)}`}>
                                                {job.matchScore}% AI Match
                                            </div>
                                            <button className="p-2.5 text-slate-400 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all">
                                                <Bookmark size={20} />
                                            </button>
                                            <button
                                                onClick={() => handleApply(job)}
                                                className="p-2.5 bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition-all shadow-lg"
                                            >
                                                <ExternalLink size={20} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {job.explanation?.skills?.map(skill => (
                                            <span key={skill} className="px-2.5 py-1 bg-slate-50 text-[10px] font-bold text-slate-500 rounded-lg uppercase tracking-wider">{skill}</span>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </section>

            <AnimatePresence>
                {applyingTo && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white w-full max-w-lg rounded-[3rem] p-10 shadow-2xl overflow-hidden relative"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16" />
                            <div className="bg-indigo-600 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-100">
                                <CheckCircle className="text-white" size={40} />
                            </div>
                            <h3 className="text-3xl font-black text-center text-slate-900 tracking-tight">Track Application?</h3>
                            <p className="text-slate-500 text-center mt-4 text-lg font-medium px-4">
                                Applied to <span className="text-indigo-600 font-bold">{applyingTo.title}</span> at <span className="text-slate-900 font-bold">{applyingTo.company}</span>?
                            </p>

                            <div className="mt-10 space-y-4">
                                <button
                                    onClick={() => trackApplication('Yes')}
                                    className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100 hover:shadow-slate-200"
                                >
                                    Log as Applied
                                </button>
                                <button
                                    onClick={() => trackApplication('No')}
                                    className="w-full py-5 bg-slate-50 text-slate-500 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-slate-100 transition-all"
                                >
                                    No, just browsing
                                </button>
                                <button
                                    onClick={() => trackApplication('Applied Earlier')}
                                    className="w-full py-4 text-slate-300 font-black text-xs uppercase tracking-widest"
                                >
                                    Already Tracked
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default JobFeed;
