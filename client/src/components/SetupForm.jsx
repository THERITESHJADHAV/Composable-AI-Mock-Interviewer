import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, User, Sparkles, UploadCloud, FileText, CheckCircle2, ChevronRight, LayoutDashboard } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

const SetupForm = ({ onStart }) => {
    const location = useLocation();
    const initialType = location.state?.interviewType || 'Tech';
    const initialContext = location.state?.context || '';
    const [formData, setFormData] = useState({
        role: '',
        type: initialType,
        context: initialContext,
        jobDescription: '',
        resume: null
    });
    const navigate = useNavigate();

    const [isThinking, setIsThinking] = useState(false);

    const onDrop = (acceptedFiles) => {
        if (acceptedFiles?.length) {
            setFormData(prev => ({ ...prev, resume: acceptedFiles[0] }));
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'text/plain': ['.txt']
        },
        maxFiles: 1
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.role && (formData.context || formData.jobDescription)) {
            setIsThinking(true);
            // Simulate a brief "processing" delay for UX
            setTimeout(() => {
                onStart(formData);
            }, 800);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column: Hero Text */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="hidden lg:block space-y-6"
            >
                <div className="inline-block px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-4 animate-fade-in">
                    🚀 Next-Gen Interview Prep
                </div>
                <h1 className="text-6xl font-outfit font-bold leading-tight">
                    <span className="text-white">Master Your</span> <br />
                    <span className="gradient-text">Next Interview</span>
                </h1>
                <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                    Experience an adaptive AI interviewer that analyzes your resume, challenges your skills, and provides real-time actionable feedback.
                </p>
                <div className="flex gap-4 pt-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                        <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                            <CheckCircle2 size={16} />
                        </div>
                        <span>Real-time Scoring</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                        <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                            <Sparkles size={16} />
                        </div>
                        <span>Custom Scenarios</span>
                    </div>
                </div>
            </motion.div>

            {/* Right Column: Form */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="glass-card p-8 rounded-3xl shadow-2xl relative overflow-hidden"
            >
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -z-10 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 blur-[100px] -z-10 pointer-events-none" />

                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/25">
                        <Briefcase className="text-white w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-outfit font-bold text-white">Setup Session</h2>
                        <p className="text-slate-400 text-sm">Customize your mock interview environment</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        {/* Target Role */}
                        <div className="group">
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 ml-1">Target Role</label>
                            <div className="relative">
                                <User className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="e.g. Senior Frontend Engineer"
                                    className="w-full bg-dark/50 border border-slate-700/50 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder-slate-600 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Resume Upload */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 ml-1">Resume (Optional)</label>
                            <div
                                {...getRootProps()}
                                className={`border-2 border-dashed rounded-xl p-6 transition-all cursor-pointer text-center group ${isDragActive
                                    ? 'border-primary bg-primary/10'
                                    : 'border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/30'
                                    }`}
                            >
                                <input {...getInputProps()} />
                                <div className="flex flex-col items-center gap-2">
                                    {formData.resume ? (
                                        <>
                                            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 mb-1">
                                                <CheckCircle2 size={20} />
                                            </div>
                                            <p className="text-sm font-medium text-white">{formData.resume.name}</p>
                                            <p className="text-xs text-slate-500">Click to change</p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:scale-110 transition-all mb-1">
                                                <UploadCloud size={20} />
                                            </div>
                                            <p className="text-sm text-slate-300">
                                                <span className="text-primary font-semibold">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-slate-500">PDF, DOCX up to 5MB</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Job Description & Context Tabs */}
                        <div className="space-y-3">
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Context & Job Description</label>
                            <textarea
                                placeholder="Paste the Job Description here to tailor the questions..."
                                className="w-full bg-dark/50 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none min-h-[100px] resize-none"
                                value={formData.jobDescription}
                                onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                            />
                            <input
                                placeholder="Additional notes (e.g. 'Focus on System Design')..."
                                className="w-full bg-dark/50 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none"
                                value={formData.context}
                                onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 mt-6">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 group"
                        >
                            <LayoutDashboard className="w-5 h-5 text-slate-400 group-hover:text-white" />
                            <span>Dashboard</span>
                        </button>

                        <button
                            type="submit"
                            disabled={isThinking || !formData.role}
                            className="flex-[2] bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                        >
                            {isThinking ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Preparing...</span>
                                </>
                            ) : (
                                <>
                                    <span>Generate Session</span>
                                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default SetupForm;
