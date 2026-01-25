import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, LogOut, CheckCircle2, AlertCircle, ChevronRight, Loader2, Sparkles, User, BrainCircuit, Activity } from 'lucide-react';
import axios from 'axios';
import { useSpeech } from '../hooks/useSpeech';

const InterviewRoom = ({ data, onFinish, onRestart }) => {
    const [history, setHistory] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [turnCount, setTurnCount] = useState(0);
    const [lastEvaluation, setLastEvaluation] = useState(null);
    const [personality, setPersonality] = useState('Neutral');
    const { speak, listen, isListening, transcript, setTranscript } = useSpeech();
    const scrollRef = useRef(null);

    useEffect(() => {
        startInterview();
    }, []);

    useEffect(() => {
        if (transcript) {
            setInput(transcript);
            setTranscript('');
        }
    }, [transcript]);

    useEffect(() => {
        if (scrollRef.current) {
            const scroll = () => {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            };
            scroll();
            // Backup for potential animation delays
            setTimeout(scroll, 100);
        }
    }, [history, isLoading]);

    const [metadata, setMetadata] = useState(null);
    const [interviewId, setInterviewId] = useState(null);

    const startInterview = async () => {
        try {
            let requestData;
            if (data.resume) {
                const formData = new FormData();
                formData.append('resume', data.resume);
                formData.append('role', data.role);
                formData.append('type', data.type);
                formData.append('context', data.context);
                formData.append('jobDescription', data.jobDescription || '');
                requestData = formData;
            } else {
                requestData = data;
            }

            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/interview/start', requestData, {
                headers: {
                    ...(data.resume ? { 'Content-Type': 'multipart/form-data' } : {}),
                    'Authorization': `Bearer ${token}`
                }
            });

            setHistory(res.data.history);
            setMetadata(res.data.metadata);
            setInterviewId(res.data.interviewId);
            speak(res.data.question);
            setIsLoading(false);
        } catch (err) {
            console.error(err);
            setIsLoading(false);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const currentAnswer = input;
        setInput('');
        setIsLoading(true);

        // Optimistic UI: Add user message immediately
        setHistory(prev => [...prev, { role: 'candidate', content: currentAnswer }]);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/interview/next', {
                ...data,
                resume: undefined,
                answer: currentAnswer,
                history: history, // Send original history (server will append the new answer)
                metadata: metadata,
                interviewId: interviewId,
                personality: personality
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setHistory(res.data.history);
            setLastEvaluation(res.data.evaluation);

            const isFinalTurn = turnCount >= 4; // 0,1,2,3,4 = 5 interchanges. After 5th answer, it's final.
            setTurnCount(prev => prev + 1);

            if (!isFinalTurn) {
                speak(res.data.question);
            } else {
                speak("Interview complete. Generating your report now.");
                setTimeout(() => handleFinish(res.data.history), 1500);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFinish = async (finalHistory) => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/interview/report', {
                ...data,
                history: finalHistory,
                interviewId: interviewId
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            onFinish(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen w-full flex flex-col md:flex-row overflow-hidden bg-dark">
            {/* LEFT SIDEBAR: Context & Stats (Hidden on mobile, viewable via drawer if needed later) */}
            <div className="hidden md:flex w-80 border-r border-white/5 flex-col p-6 gap-6 bg-glass">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                        <BrainCircuit size={20} />
                    </div>
                    <div>
                        <h1 className="font-outfit font-bold text-lg text-white">AI Interviewer</h1>
                        <p className="text-xs text-slate-400">Adaptive Session</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Target Role</label>
                        <p className="text-sm text-white font-medium">{data.role}</p>
                    </div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Interview Type</label>
                    <span className="inline-block px-2 py-1 rounded bg-secondary/20 text-secondary text-xs font-medium border border-secondary/20">
                        {data.type}
                    </span>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Interviewer Mode</label>
                    <div className="flex flex-col gap-2">
                        {['Friendly', 'Neutral', 'Strict'].map((mode) => (
                            <button
                                key={mode}
                                onClick={() => setPersonality(mode)}
                                className={`text-left px-3 py-2 rounded-lg text-sm transition-all border ${personality === mode
                                    ? 'bg-primary/20 border-primary text-primary'
                                    : 'bg-transparent border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                    }`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1" />

                <button onClick={onRestart} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                    <LogOut size={16} /> End Session
                </button>
            </div>

            {/* CENTER: Chat Interface */}
            <div className="flex-1 flex flex-col h-[100dvh] md:h-screen relative">
                {/* Mobile Header */}
                <div className="md:hidden flex justify-between items-center p-4 border-b border-white/5 bg-dark/80 backdrop-blur-md sticky top-0 z-10">
                    <h2 className="font-outfit font-bold text-white">{data.role}</h2>
                    <span className="text-xs text-slate-400 px-2 py-1 bg-white/5 rounded-full">Question {Math.min(turnCount + 1, 6)} of 6</span>
                </div>

                {/* Progress Bar (Desktop) */}
                <div className="hidden md:block w-full h-1 bg-white/5">
                    <motion.div
                        className="h-full bg-gradient-to-r from-primary to-secondary"
                        initial={{ width: 0 }}
                        animate={{ width: `${((turnCount + 1) / 5) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth" ref={scrollRef}>
                    <AnimatePresence mode='popLayout'>
                        {history.map((msg, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.3 }}
                                className={`flex gap-4 ${msg.role === 'interviewer' ? 'justify-start' : 'justify-end'}`}
                            >
                                {msg.role === 'interviewer' && (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex-shrink-0 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                                        <Sparkles size={14} />
                                    </div>
                                )}

                                <div className={`max-w-[85%] md:max-w-[70%] p-4 md:p-6 rounded-2xl text-sm md:text-base leading-relaxed ${msg.role === 'interviewer'
                                    ? 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'
                                    : 'bg-primary text-white shadow-xl shadow-primary/10 rounded-tr-none'
                                    }`}>
                                    {msg.content}
                                </div>

                                {msg.role === 'candidate' && (
                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center text-slate-300">
                                        <User size={14} />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                        {isLoading && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex-shrink-0 flex items-center justify-center text-white">
                                    <Sparkles size={14} />
                                </div>
                                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-1 items-center">
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 bg-dark/80 backdrop-blur-xl border-t border-white/5 relative z-20">
                    <div className="max-w-4xl mx-auto flex gap-3">
                        <button
                            onClick={listen}
                            className={`p-3 rounded-xl transition-all ${isListening
                                ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse'
                                : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5'
                                }`}
                        >
                            {isListening ? <Mic size={20} /> : <MicOff size={20} />}
                        </button>
                        <div className="flex-1 relative">
                            <input
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pl-4 pr-12 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none"
                                placeholder="Type your answer..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading || !input.trim()}
                                className="absolute right-2 top-2 p-1.5 bg-primary hover:bg-secondary text-white rounded-lg transition-all disabled:opacity-0 disabled:scale-75"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDEBAR: Live Feedback */}
            <div className="hidden lg:flex w-80 border-l border-white/5 flex-col bg-glass">
                <div className="p-6 border-b border-white/5">
                    <h3 className="font-outfit font-bold text-white flex items-center gap-2">
                        <Activity size={18} className="text-green-400" />
                        Live Analysis
                    </h3>
                </div>

                <div className="p-6 flex-1 overflow-y-auto">
                    {lastEvaluation ? (
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={turnCount}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-6"
                            >
                                <div className="text-center">
                                    <div className="w-24 h-24 mx-auto rounded-full border-4 border-white/10 flex items-center justify-center relative mb-2">
                                        <svg className="w-full h-full absolute top-0 left-0 -rotate-90">
                                            <circle
                                                cx="48" cy="48" r="44"
                                                fill="none" stroke="currentColor" strokeWidth="4"
                                                className="text-primary/20"
                                            />
                                            <circle
                                                cx="48" cy="48" r="44"
                                                fill="none" stroke="currentColor" strokeWidth="4"
                                                className="text-primary transition-all duration-1000 ease-out"
                                                strokeDasharray="276"
                                                strokeDashoffset={276 - (276 * (lastEvaluation.score / 10))}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <span className="text-3xl font-bold font-outfit text-white">{lastEvaluation.score}</span>
                                    </div>
                                    <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Answer Strength</p>
                                </div>

                                <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                    <p className="text-sm text-slate-300 italic leading-relaxed">"{lastEvaluation.feedback}"</p>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Key Strengths</label>
                                    <div className="flex flex-wrap gap-2 text-xs">
                                        {lastEvaluation.strengths.map((s, i) => (
                                            <span key={i} className="px-2 py-1 rounded-md bg-green-500/10 text-green-400 border border-green-500/20">{s}</span>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 gap-4 opacity-50">
                            <BrainCircuit size={48} className="animate-pulse-slow" />
                            <p className="text-sm px-4">AI is analyzing your responses in real-time...</p>
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
};

export default InterviewRoom;
