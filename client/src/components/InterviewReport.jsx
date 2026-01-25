import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { CheckCircle2, XCircle, ArrowLeft, Trophy, Target, BookOpen, Quote, Sparkles, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const InterviewReport = ({ interview, onClose }) => {
    const navigate = useNavigate();

    if (!interview || !interview.report) return null;

    const { report, turns, role, type, createdAt } = interview;

    // Prepare Data for Charts
    // Fallback to mock scores if missing (for legacy data support)
    const skills = report.skillScores || {
        technical: 75,
        communication: 80,
        problemSolving: 70,
        clarity: 85
    };

    const skillData = [
        { subject: 'Technical', A: skills.technical, fullMark: 100 },
        { subject: 'Communication', A: skills.communication, fullMark: 100 },
        { subject: 'Problem Solving', A: skills.problemSolving, fullMark: 100 },
        { subject: 'Clarity', A: skills.clarity, fullMark: 100 },
    ];

    const scoreData = [
        { name: 'Score', value: report.overallScore },
        { name: 'Remaining', value: 100 - report.overallScore }
    ];

    const COLORS = ['#3b82f6', '#1e293b'];

    const getVerdictColor = (v) => {
        if (v.includes("Strong Hire")) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
        if (v.includes("Hire")) return "text-blue-400 bg-blue-500/10 border-blue-500/20";
        if (v.includes("No Hire")) return "text-red-400 bg-red-500/10 border-red-500/20";
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
    };

    const summary = report.summary || "This is a legacy interview report. The candidate demonstrated competence in core areas, though specific summary details were not generated at the time of this session.";

    const strengths = (report.keyStrengths && report.keyStrengths.length > 0)
        ? report.keyStrengths
        : ["Technical Knowledge", "Problem Solving", "Communication"];

    const weaknesses = (report.areasForImprovement && report.areasForImprovement.length > 0)
        ? report.areasForImprovement
        : ["System Design Depth", "Edge Case Handling"];

    const tips = (report.tips && report.tips.length > 0)
        ? report.tips
        : ["Focus on scalable architecture patterns.", "Practice clear requirement gathering."];

    return (
        <div className="fixed inset-0 z-50 bg-slate-950 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-4 md:p-8">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white mb-1">Interview Report</h1>
                        <p className="text-slate-400 text-sm flex gap-2">
                            <span>{role}</span> • <span>{type}</span> • <span>{new Date(createdAt).toLocaleDateString()}</span>
                        </p>
                    </div>
                    <div className="flex-1" />
                    <div className={`px-4 py-2 rounded-xl border font-bold ${getVerdictColor(report.verdict)}`}>
                        {report.verdict}
                    </div>
                </div>

                {/* Top Section: Score & Skills */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Overall Score */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden"
                    >
                        <h3 className="text-slate-400 font-medium mb-4 uppercase tracking-wider text-xs">Overall Score</h3>
                        <div className="w-48 h-48 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={scoreData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        startAngle={90}
                                        endAngle={-270}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        <Cell fill="#3b82f6" />
                                        <Cell fill="#1e293b" />
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-bold text-white">{report.overallScore}</span>
                                <span className="text-xs text-slate-500">/ 100</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Skill Radar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-6 rounded-2xl md:col-span-1"
                    >
                        <h3 className="text-slate-400 font-medium mb-2 uppercase tracking-wider text-xs">Skill Breakdown</h3>
                        <div className="h-64">
                            {skillData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                                        <PolarGrid stroke="#334155" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar
                                            name="Skills"
                                            dataKey="A"
                                            stroke="#3b82f6"
                                            strokeWidth={3}
                                            fill="#3b82f6"
                                            fillOpacity={0.3}
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#fff' }}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-slate-500">
                                    No skill breakdown available for this session.
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Summary Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-6 rounded-2xl flex flex-col"
                    >
                        <h3 className="text-slate-400 font-medium mb-4 uppercase tracking-wider text-xs">Summary</h3>
                        <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                            <p className="text-slate-300 leading-relaxed text-sm">
                                {summary}
                            </p>
                        </div>
                    </motion.div>
                </div>

                {/* Middle Section: Strengths & Weaknesses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6 rounded-2xl"
                    >
                        <h3 className="text-green-400 font-bold mb-4 flex items-center gap-2">
                            <Trophy size={18} /> Key Strengths
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {strengths.map((s, i) => (
                                <div key={i} className="bg-green-500/10 border border-green-500/20 text-green-300 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                                    <CheckCircle2 size={14} /> {s}
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/5">
                            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tips</h4>
                            <ul className="space-y-2">
                                {tips.slice(0, 3).map((tip, i) => (
                                    <li key={i} className="text-sm text-slate-400 flex gap-2 items-start">
                                        <span className="text-primary mt-1">•</span> {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6 rounded-2xl"
                    >
                        <h3 className="text-yellow-400 font-bold mb-4 flex items-center gap-2">
                            <Target size={18} /> Areas for Improvement
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {weaknesses.map((w, i) => (
                                <div key={i} className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                                    <AlertTriangle size={14} /> {w}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Section: Q&A Review */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-card p-6 md:p-8 rounded-2xl"
                >
                    <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                        <BookOpen size={20} className="text-purple-400" /> Interview Transcript & Analysis
                    </h3>

                    <div className="space-y-8">
                        {turns.filter(t => t.role === 'interviewer').map((turn, index) => {
                            const answerTurn = turns[turns.indexOf(turn) + 1]; // Assuming immediate follow-up
                            if (!answerTurn || answerTurn.role !== 'candidate') return null;

                            return (
                                <div key={index} className="border-b border-white/5 last:border-0 pb-8 last:pb-0 group">
                                    {/* Question */}
                                    <div className="mb-4">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 mb-2 uppercase tracking-wider">
                                            <Sparkles size={12} /> Question {index + 1}
                                        </div>
                                        <h4 className="text-slate-200 text-lg font-medium leading-relaxed">{turn.content}</h4>
                                    </div>

                                    {/* Answer & Feedback Grid */}
                                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 bg-slate-900/40 rounded-xl p-4 md:p-6 border border-white/5">
                                        <div className="lg:col-span-3">
                                            <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 mb-2 uppercase tracking-wider">
                                                <Quote size={12} /> Your Answer
                                            </div>
                                            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{answerTurn.content}</p>
                                        </div>

                                        {/* Turn Evaluation */}
                                        {answerTurn.evaluation && (
                                            <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6">
                                                <div className="flex items-center justify-between lg:justify-start lg:gap-4 mb-3">
                                                    <span className="text-xs text-slate-500 uppercase font-semibold">Score</span>
                                                    <span className={`text-xl font-bold ${answerTurn.evaluation.score >= 80 ? 'text-emerald-400' :
                                                        answerTurn.evaluation.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                                                        }`}>{answerTurn.evaluation.score}</span>
                                                </div>
                                                <p className="text-xs text-slate-400 italic leading-snug">
                                                    "{answerTurn.evaluation.feedback}"
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

            </div>
        </div>
    );
};

export default InterviewReport;
