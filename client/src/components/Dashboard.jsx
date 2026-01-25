import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Award, TrendingUp, Clock, AlertCircle, ArrowRight, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import InterviewReport from './InterviewReport';
import { API_URL } from '../config';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const config = { headers: { Authorization: `Bearer ${token}` } };

                const statsRes = await axios.get(`${API_URL}/api/dashboard/stats`, config);
                const interviewsRes = await axios.get(`${API_URL}/api/dashboard/interviews`, config);

                setStats(statsRes.data);
                setInterviews(interviewsRes.data);
            } catch (error) {
                console.error("Dashboard Error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handleViewReport = async (id) => {
        console.log("Opening report for:", id);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/api/dashboard/interviews/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedInterview(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
                Loading dashboard...
            </div>
        );
    }

    if (!stats) return null;

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-12 relative">
            <AnimatePresence>
                {selectedInterview && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, zIndex: 9999 }}
                    >
                        <InterviewReport interview={selectedInterview} onClose={() => setSelectedInterview(null)} />
                    </motion.div>
                )}
            </AnimatePresence>

            <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">My Progress</h1>
                    <p className="text-slate-400">Track your interview preparation journey.</p>
                </div>
                <button
                    onClick={() => navigate('/setup')}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                    Start New Interview <ArrowRight className="w-4 h-4" />
                </button>
            </header>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-900/50 backdrop-blur border border-slate-800 p-6 rounded-2xl"
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm">Total Interviews</p>
                            <h3 className="text-2xl font-bold text-white">{stats.totalInterviews}</h3>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-slate-900/50 backdrop-blur border border-slate-800 p-6 rounded-2xl"
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                            <Award className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm">Completed</p>
                            <h3 className="text-2xl font-bold text-white">{stats.completedInterviews}</h3>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-slate-900/50 backdrop-blur border border-slate-800 p-6 rounded-2xl"
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                            <AlertCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm">Focus Area</p>
                            <h3 className="text-lg font-bold text-white truncate max-w-[150px]">
                                {stats.topWeaknesses?.[0]?.text || "None yet"}
                            </h3>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Weakness Analysis Chart */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="bg-slate-900/50 backdrop-blur border border-slate-800 p-6 rounded-2xl"
                >
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-400" /> Improvement Areas
                    </h3>
                    <div className="h-64">
                        {stats.topWeaknesses.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.topWeaknesses} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="text" type="category" width={150} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                                        cursor={{ fill: '#1e293b', opacity: 0.4 }}
                                    />
                                    <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-500">
                                No weakness data available yet. Complete an interview!
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Recent History List */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="bg-slate-900/50 backdrop-blur border border-slate-800 p-6 rounded-2xl flex flex-col"
                >
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-emerald-400" /> Recent Interviews
                    </h3>
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[300px] scrollbar-thin scrollbar-thumb-slate-700">
                        {interviews.length > 0 ? interviews.slice(0, 5).map((interview) => (
                            <div
                                key={interview._id}
                                className="bg-slate-800/50 hover:bg-slate-800 p-4 rounded-xl border border-slate-700/50 transition-colors cursor-pointer group relative z-10"
                                onClick={() => handleViewReport(interview._id)}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-white mb-1">{interview.role}</h4>
                                        <div className="flex items-center gap-2 text-xs text-slate-400">
                                            <span className="capitalize px-2 py-0.5 rounded-full bg-slate-700 border border-slate-600">
                                                {interview.type}
                                            </span>
                                            <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {interview.report ? (
                                            <div className="text-right">
                                                <span className="block text-xl font-bold text-white">{interview.report.overallScore}<span className="text-xs text-slate-500 font-normal">/100</span></span>
                                                <span className={`text-xs font-medium ${interview.report.verdict?.includes('Hire') ? 'text-emerald-400' : 'text-slate-400'
                                                    }`}>{interview.report.verdict || 'Completed'}</span>
                                            </div>
                                        ) : (
                                            <span className="text-yellow-400 text-xs font-medium bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20">In Progress</span>
                                        )}
                                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all">
                                            <ArrowRight size={16} className="text-slate-500 group-hover:text-white" />
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none">
                                    <div className="bg-slate-900/90 border border-slate-700 px-4 py-2 rounded-full shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                        <span className="text-sm font-bold text-blue-400">Click to view report</span>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center text-slate-500 py-8">
                                No interviews found. Start your first one!
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

        </div>
    );
};

export default Dashboard;
