import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, XCircle, ArrowRight, Calendar, Building, MapPin, Briefcase, TrendingUp, Users, Award, Ghost } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function StatCard({ icon: Icon, label, value, color, delay }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-sm flex items-center justify-between"
        >
            <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">{label}</span>
                <span className="text-3xl font-black text-slate-900">{value}</span>
            </div>
            <div className={`p-4 rounded-2xl ${color} bg-opacity-10`}>
                <Icon className={color.replace('bg-', 'text-')} size={24} />
            </div>
        </motion.div>
    );
}

function Dashboard() {
    const [applications, setApplications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/applications`);
            setApplications(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const statusConfig = {
        'Applied': { color: 'text-blue-600 bg-blue-50 border-blue-100', icon: Clock },
        'Interview': { color: 'text-indigo-600 bg-indigo-50 border-indigo-100', icon: Users },
        'Offer': { color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: Award },
        'Rejected': { color: 'text-rose-600 bg-rose-50 border-rose-100', icon: XCircle }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await axios.put(`${API_URL}/api/applications/${id}`, { status: newStatus });
            setApplications(apps => apps.map(app =>
                app.id === id ? {
                    ...app,
                    status: newStatus,
                    timeline: [...app.timeline, { status: newStatus, date: new Date().toISOString() }]
                } : app
            ));
        } catch (err) {
            console.error("Failed to update status", err);
        }
    };

    return (
        <div className="space-y-10">
            <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Career Tracking</h2>
                <p className="text-slate-500 font-medium mt-1">Manage your professional journey with precision.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={Briefcase}
                    label="Active Applications"
                    value={applications.length}
                    color="bg-indigo-600"
                    delay={0.1}
                />
                <StatCard
                    icon={Users}
                    label="Interviews"
                    value={applications.filter(a => a.status === 'Interview').length}
                    color="bg-amber-500"
                    delay={0.2}
                />
                <StatCard
                    icon={Award}
                    label="Offers Received"
                    value={applications.filter(a => a.status === 'Offer').length}
                    color="bg-emerald-500"
                    delay={0.3}
                />
                <StatCard
                    icon={TrendingUp}
                    label="Success Rate"
                    value={applications.length ? Math.round((applications.filter(a => a.status !== 'Rejected').length / applications.length) * 100) + '%' : '0%'}
                    color="bg-slate-900"
                    delay={0.4}
                />
            </div>

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight italic uppercase text-sm">Active Timeline</h3>
                </div>

                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2].map(i => <div key={i} className="h-40 bg-white animate-pulse rounded-[2.5rem] border border-slate-100" />)}
                    </div>
                ) : applications.length === 0 ? (
                    <div className="bg-white text-center py-24 rounded-[3rem] border border-slate-200/60 shadow-sm border-dashed">
                        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Ghost className="text-slate-300" size={40} />
                        </div>
                        <h3 className="text-xl font-black text-slate-900">No active tracking</h3>
                        <p className="text-slate-400 mt-2 max-w-xs mx-auto text-sm font-medium">Head to the job feed to start tracking your applications with AI intelligence.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8">
                        {applications.map((app, idx) => (
                            <motion.div
                                key={app.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="premium-card p-8 group"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-slate-100">
                                    <div className="flex items-center space-x-6">
                                        <div className="h-16 w-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-slate-200">
                                            {app.company.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-slate-900">{app.jobTitle}</h3>
                                            <div className="flex items-center space-x-4 mt-2">
                                                <span className="text-sm font-bold text-slate-500 flex items-center">
                                                    <Building size={14} className="mr-1.5 opacity-40" /> {app.company}
                                                </span>
                                                <span className="text-sm font-bold text-indigo-500 flex items-center bg-indigo-50 px-3 py-0.5 rounded-full">
                                                    <Clock size={14} className="mr-1.5" /> Applied {new Date(app.timestamp).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                                        {Object.keys(statusConfig).map(status => (
                                            <button
                                                key={status}
                                                onClick={() => updateStatus(app.id, status)}
                                                className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${app.status === status
                                                    ? statusConfig[status].color + ' shadow-sm'
                                                    : 'text-slate-400 hover:text-slate-900 hover:bg-white'
                                                    }`}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-8 relative pt-2">
                                    <div className="flex items-center justify-between overflow-x-auto no-scrollbar pb-2">
                                        {app.timeline.map((event, tIdx) => (
                                            <div key={tIdx} className="flex flex-col items-center min-w-[140px] relative">
                                                <div className={`z-10 w-4 h-4 rounded-full border-4 border-white shadow-md mb-4 transition-all duration-500 ${tIdx === app.timeline.length - 1 ? 'bg-indigo-600 scale-125' : 'bg-emerald-500'
                                                    }`}></div>
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${tIdx === app.timeline.length - 1 ? 'text-indigo-600' : 'text-slate-400'
                                                    }`}>{event.status}</span>
                                                <span className="text-[10px] text-slate-400 mt-1 font-bold">{new Date(event.date).toLocaleDateString()}</span>

                                                {tIdx < app.timeline.length - 0 && (
                                                    <div className="absolute top-2 left-1/2 w-full h-[2px] bg-slate-100 -z-0">
                                                        <div className={`h-full transition-all duration-700 ${tIdx < app.timeline.length - 1 ? 'bg-emerald-500' : 'bg-transparent'}`} style={{ width: '100%' }}></div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        <div className="flex-1 border-t-2 border-dashed border-slate-100 mt-2 min-w-[60px]"></div>
                                        <div className="text-[10px] font-black text-indigo-400 italic px-6 uppercase tracking-widest">In Motion</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
