import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bot, Sparkles, Zap, BarChart3, ShieldCheck, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-[#0f172a] text-white selection:bg-blue-500/30">
            {/* Navigation */}
            <nav className="flex items-center justify-between px-6 py-6 md:px-12 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                        <Bot className="text-white w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">AI Interviewer</span>
                </div>
                <div className="flex items-center gap-6">
                    <Link to="/login" className="text-slate-400 hover:text-white transition-colors">Sign In</Link>
                    <Link
                        to="/signup"
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-full font-medium transition-all shadow-lg shadow-blue-500/20"
                    >
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="px-6 pt-20 pb-32 md:px-12 max-w-7xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-8">
                        <Sparkles className="w-4 h-4" />
                        <span>Next-Gen Interview Preparation</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-white to-slate-400 bg-clip-text text-transparent">
                        Master Your Next <br /> Tech Interview
                    </h1>

                    <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Practice with an adaptive AI that evaluates your answers in real-time, provides detailed feedback, and tracks your progress.
                    </p>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                        <Link
                            to="/signup"
                            className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-semibold text-lg transition-all shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2"
                        >
                            Start Free Session <ArrowRight className="w-5 h-5" />
                        </Link>
                        <button className="w-full md:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl font-semibold text-lg transition-all border border-slate-700">
                            Watch Demo
                        </button>
                    </div>
                </motion.div>

                {/* Features Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
                >
                    <div className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 transition-colors group">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Zap className="text-blue-500 w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Adaptive Learning</h3>
                        <p className="text-slate-400 leading-relaxed">
                            Our AI tailors questions based on your resume and previous answers, creating a unique interview experience.
                        </p>
                    </div>

                    <div className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 transition-colors group">
                        <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <BarChart3 className="text-cyan-500 w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Real-time Feedback</h3>
                        <p className="text-slate-400 leading-relaxed">
                            Get instant scores and detailed analysis of your strengths and areas for improvement after every turn.
                        </p>
                    </div>

                    <div className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 transition-colors group">
                        <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="text-purple-500 w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Professional Reports</h3>
                        <p className="text-slate-400 leading-relaxed">
                            Download a comprehensive PDF report summarizing your performance to track your growth over time.
                        </p>
                    </div>
                </motion.div>
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-800 py-12 px-6 md:px-12">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 opacity-50">
                        <Bot className="w-5 h-5" />
                        <span className="text-sm">© 2026 AI Interviewer Inc.</span>
                    </div>
                    <div className="flex gap-8 text-sm text-slate-500">
                        <a href="#" className="hover:text-slate-300">Privacy Policy</a>
                        <a href="#" className="hover:text-slate-300">Terms of Service</a>
                        <a href="#" className="hover:text-slate-300">Contact Us</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
