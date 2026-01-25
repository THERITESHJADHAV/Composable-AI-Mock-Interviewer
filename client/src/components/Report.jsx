import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, RefreshCw, Trophy, Star, TrendingUp, AlertTriangle, FileText, CheckCircle2, Sparkles } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Report = ({ results, onRestart }) => {
    const reportRef = useRef();

    const handleDownload = async () => {
        const element = reportRef.current;
        const canvas = await html2canvas(element);
        const data = canvas.toDataURL('image/png');

        const pdf = new jsPDF();
        const imgProperties = pdf.getImageProperties(data);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProperties.height * pdfWidth) / imgProperties.width;

        pdf.addImage(data, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('interview-report.pdf');
    };

    if (!results) return null;

    // Determine verdict color/icon
    const isSuccess = results.overallScore >= 7;
    const VerdictIcon = isSuccess ? Trophy : TrendingUp;
    const verdictColor = isSuccess ? 'text-green-400' : 'text-orange-400';
    const verdictBg = isSuccess ? 'bg-green-500/10 border-green-500/20' : 'bg-orange-500/10 border-orange-500/20';

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">

            {/* Action Bar */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-outfit font-bold text-white">Interview Report</h1>
                <div className="flex gap-3">
                    <button
                        onClick={onRestart}
                        className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 transition-all flex items-center gap-2"
                    >
                        <RefreshCw size={18} /> Retry
                    </button>
                    <button
                        onClick={handleDownload}
                        className="px-4 py-2 rounded-lg bg-primary hover:bg-secondary text-white shadow-lg shadow-primary/20 transition-all flex items-center gap-2"
                    >
                        <Download size={18} /> Download PDF
                    </button>
                </div>
            </div>

            {/* Main Dashboard Grid */}
            <div ref={reportRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-dark p-1"> {/* p-1 ensures bg color for PDF capture */}

                {/* Score Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-8 rounded-3xl md:col-span-1 flex flex-col items-center justify-center text-center relative overflow-hidden"
                >
                    <div className={`absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] ${isSuccess ? 'from-green-500 via-dark to-dark' : 'from-orange-500 via-dark to-dark'}`} />

                    <div className="relative mb-6">
                        <svg className="w-40 h-40 -rotate-90">
                            <circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-800" />
                            <circle
                                cx="80" cy="80" r="70"
                                fill="none" stroke="currentColor" strokeWidth="8"
                                className={`${isSuccess ? 'text-green-500' : 'text-orange-500'} drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]`}
                                strokeDasharray="440"
                                strokeDashoffset={440 - (440 * (results.overallScore / 10))}
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-bold font-outfit text-white">{results.overallScore}</span>
                            <span className="text-sm text-slate-400 uppercase tracking-widest mt-1">/10</span>
                        </div>
                    </div>

                    <div className={`px-4 py-2 rounded-full border ${verdictBg} ${verdictColor} flex items-center gap-2 text-sm font-bold uppercase tracking-wider mb-4`}>
                        <VerdictIcon size={16} />
                        {results.verdict || (isSuccess ? 'Great Job!' : 'Keep Practicing')}
                    </div>
                </motion.div>

                {/* Summary & Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card p-8 rounded-3xl md:col-span-2 space-y-6"
                >
                    <div>
                        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                            <FileText className="text-primary" size={24} />
                            Executive Summary
                        </h2>
                        <p className="text-slate-400 leading-relaxed text-lg">
                            {results.summary}
                        </p>
                    </div>
                    <button
                        onClick={onRestart}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-xl transition-all"
                    >
                        <RefreshCw size={18} />
                        Start New Session
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default Report;
