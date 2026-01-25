import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bot, Sparkles, Zap, BarChart3, ShieldCheck, ArrowRight, Code2, Cpu, Globe, User } from 'lucide-react';

const LandingPage = () => {
    const { scrollY } = useScroll();
    const y1 = useTransform(scrollY, [0, 500], [0, 200]);
    const y2 = useTransform(scrollY, [0, 500], [0, -150]);

    return (
        <div className="min-h-screen bg-[#030712] text-white selection:bg-primary/30 overflow-hidden relative">
            {/* Ambient Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-pulse-slow" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px] animate-pulse-slow delay-1000" />
            </div>

            {/* Grid Pattern Overlay */}
            <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 z-0 mix-blend-overlay"></div>

            {/* Navigation */}
            <nav className="relative z-50 flex items-center justify-between px-6 py-6 md:px-12 max-w-7xl mx-auto backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                        <div className="relative w-12 h-12 bg-[#0b0f19] border border-white/10 rounded-xl flex items-center justify-center">
                            <Bot className="text-primary w-6 h-6" />
                        </div>
                    </div>
                    <span className="text-xl font-bold tracking-tight font-outfit bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">AI Interviewer</span>
                </div>
                <div className="flex items-center gap-6 hidden md:flex">
                    <Link to="/login" className="text-slate-400 hover:text-white transition-colors text-sm font-medium">Sign In</Link>
                    <Link
                        to="/signup"
                        className="group relative px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full font-medium transition-all overflow-hidden"
                    >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        <span className="relative flex items-center gap-2">
                            Get Started <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 px-6 pt-12 pb-32 md:px-12 max-w-7xl mx-auto text-center perspective-1000">

                {/* Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-5xl md:text-7xl font-bold mb-8 font-outfit tracking-tight leading-tight"
                >
                    Redefining the <br />
                    <span className="relative inline-block px-4">
                        <span className="absolute inset-0 bg-white transform -skew-x-12 rounded-lg opacity-10"></span>
                        <span className="relative bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                            Interview Experience
                        </span>
                    </span>
                </motion.h1>

                {/* Central Interaction Bar (Search Style) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="relative max-w-2xl mx-auto mb-16 z-20"
                >
                    <div className="p-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-xl flex flex-col md:flex-row items-center gap-2 shadow-2xl shadow-primary/10">
                        <div className="flex-1 w-full px-6 py-3 flex items-center gap-3 border-b md:border-b-0 md:border-r border-white/5">
                            <Sparkles className="text-slate-400 w-5 h-5 flex-shrink-0" />
                            <input
                                type="text"
                                placeholder="Target Role (e.g. Java Dev)"
                                className="bg-transparent border-none outline-none text-white placeholder-slate-500 w-full text-sm"
                            />
                        </div>
                        <div className="w-full md:w-48 px-4 py-2 border-b md:border-b-0 border-white/5">
                            <select className="bg-transparent border-none outline-none text-slate-300 text-sm w-full cursor-pointer hover:text-white transition-colors">
                                <option value="" className="bg-dark">Tech Interview</option>
                                <option value="" className="bg-dark">Behavioral</option>
                                <option value="" className="bg-dark">System Design</option>
                            </select>
                        </div>
                        <Link to="/setup" className="w-full md:w-auto p-3 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center shadow-lg hover:shadow-primary/25 transition-all hover:scale-105 active:scale-95 group">
                            <ArrowRight className="text-white w-5 h-5 group-hover:-rotate-45 transition-transform duration-300" />
                        </Link>
                    </div>
                    {/* Popular Tags */}
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <span className="text-xs text-slate-500 font-medium mr-2">Popular:</span>
                        {['Software Engineer', 'Product Manager', 'Data Scientist'].map(tag => (
                            <span key={tag} className="text-xs px-3 py-1 bg-white/5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors border border-white/5">
                                {tag}
                            </span>
                        ))}
                    </div>
                </motion.div>

                {/* Central 3D Character & Floating Elements */}
                <div className="relative max-w-5xl mx-auto h-[500px] md:h-[600px] flex items-center justify-center">

                    {/* Connector Lines (SVG) */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40 overflow-visible">
                        {/* Left Line */}
                        <motion.path
                            d="M 200,300 C 100,300 100,150 200,150"
                            fill="none" stroke="url(#grad1)" strokeWidth="2" strokeDasharray="5,5"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: "easeInOut" }}
                        />
                        {/* Right Line */}
                        <motion.path
                            d="M 800,300 C 900,300 900,200 800,200"
                            fill="none" stroke="url(#grad2)" strokeWidth="2" strokeDasharray="5,5"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: "easeInOut", delay: 0.5 }}
                        />
                        <defs>
                            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style={{ stopColor: '#6366f1', stopOpacity: 0 }} />
                                <stop offset="100%" style={{ stopColor: '#6366f1', stopOpacity: 1 }} />
                            </linearGradient>
                            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style={{ stopColor: '#a855f7', stopOpacity: 1 }} />
                                <stop offset="100%" style={{ stopColor: '#a855f7', stopOpacity: 0 }} />
                            </linearGradient>
                        </defs>
                    </svg>

                    {/* Main Character Image */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative z-10 w-[300px] md:w-[450px]"
                    >
                        <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent blur-3xl -bottom-10 rounded-full w-3/4 mx-auto" />
                        <img
                            src="/hero_char.png"
                            alt="3D Character"
                            className="w-full h-auto drop-shadow-2xl relative z-10 hover:scale-105 transition-transform duration-500 ease-in-out"
                        />
                    </motion.div>

                    {/* Floating Cards - Left */}
                    <motion.div
                        animate={{ y: [0, -15, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute left-4 md:left-20 top-1/4 z-20"
                    >
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md shadow-xl flex items-center gap-3 w-48">
                            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                                <Zap size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Preparation</p>
                                <p className="text-sm font-bold text-white">Faster & Smarter</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        animate={{ y: [0, 15, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        className="absolute left-10 md:left-32 bottom-1/4 z-20"
                    >
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md shadow-xl w-40">
                            <p className="text-xs text-slate-400 mb-2">Top Categories</p>
                            <div className="flex gap-1 h-12 items-end justify-between">
                                <div className="w-2 bg-slate-600/50 h-6 rounded-t-sm" />
                                <div className="w-2 bg-primary/50 h-10 rounded-t-sm" />
                                <div className="w-2 bg-secondary/50 h-8 rounded-t-sm" />
                                <div className="w-2 bg-slate-600/50 h-4 rounded-t-sm" />
                            </div>
                        </div>
                    </motion.div>

                    {/* Floating Cards - Right */}
                    <motion.div
                        animate={{ y: [0, -20, 0] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                        className="absolute right-4 md:right-20 top-1/3 z-20"
                    >
                        <div className="p-3 pr-6 bg-white/5 border border-white/10 rounded-full backdrop-blur-md shadow-xl flex items-center gap-3">
                            <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" className="w-8 h-8 rounded-full bg-white p-1" alt="G" />
                            <div>
                                <p className="text-[10px] text-slate-400">Target Role</p>
                                <p className="text-xs font-bold text-white">Google SWE</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1 }}
                        className="absolute right-10 md:right-40 bottom-1/3 z-20"
                    >
                        <div className="relative">
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#030712]" />
                            <div className="flex -space-x-3">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-10 h-10 rounded-full bg-slate-700 border-2 border-[#030712] flex items-center justify-center text-xs font-bold text-white">
                                        <User size={14} />
                                    </div>
                                ))}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-2 text-center">1k+ Users</p>
                        </div>
                    </motion.div>

                </div>
            </main>

            {/* Features Glass Grid */}
            <section className="relative z-10 px-6 py-32 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { icon: Cpu, color: 'text-blue-400', bg: 'bg-blue-400/10', title: 'Adaptive Engine', desc: 'Questions get harder as you answer correctly, matching real interview flow.' },
                        { icon: Globe, color: 'text-cyan-400', bg: 'bg-cyan-400/10', title: 'Multi-Language', desc: 'Support for Java, Python, JavaScript, and more with syntax highlighting.' },
                        { icon: ShieldCheck, color: 'text-purple-400', bg: 'bg-purple-400/10', title: 'Detailed Reports', desc: 'Get a breakdown of your soft skills, technical accuracy, and improvement tips.' }
                    ].map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="group relative p-8 rounded-3xl bg-white/5 border border-white/5 hover:border-white/10 transition-all hover:bg-white/[0.07] overflow-hidden"
                        >
                            <div className={`w-14 h-14 ${feature.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                <feature.icon className={`${feature.color} w-7 h-7`} />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-200 font-outfit">{feature.title}</h3>
                            <p className="text-slate-400 leading-relaxed text-sm">
                                {feature.desc}
                            </p>
                            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Minimal Footer */}
            <footer className="border-t border-white/5 py-12 px-6 md:px-12 relative z-10 bg-[#030712]">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity cursor-pointer">
                        <Bot className="w-5 h-5" />
                        <span className="text-sm font-medium">© 2026 AI Interviewer Inc.</span>
                    </div>
                    <div className="flex gap-8 text-sm text-slate-500">
                        {['Privacy', 'Terms', 'Contact', 'Twitter'].map((item) => (
                            <a key={item} href="#" className="hover:text-white transition-colors relative group">
                                {item}
                                <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all group-hover:w-full" />
                            </a>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
