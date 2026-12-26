import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutGrid,
    Code2,
    Users,
    Briefcase,
    Layers,
    FileText,
    TrendingUp,
    Settings,
    ChevronRight,
    ChevronLeft,
    Search,
    Bell,
    Sparkles,
    Zap,
    Play,
    Target,
    Clock,
    ArrowUpRight,
    Star,
    Calendar,
    Brain,
    LogOut,
    X,
    UploadCloud,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    MessagesSquare,
    Send,
    Mic,
    MicOff,
    Volume2,
    VolumeX
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import InterviewReport from './InterviewReport';
import { API_URL } from '../config';
import { useSpeech } from '../hooks/useSpeech';

const GroupDiscussionIcon = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="1 1 22 22" fill="none" className={`${className} scale-125`}>
        {/* Top person */}
        <circle cx="12" cy="4.2" r="2.1" fill="currentColor" />
        <path d="M8.5 9.6c0-1.6 1.5-2.6 3.5-2.6s3.5 1 3.5 2.6v.4H8.5v-.4z" fill="currentColor" />
        {/* Bottom-left person */}
        <circle cx="5.2" cy="15" r="2.1" fill="currentColor" />
        <path d="M1.7 20.4c0-1.6 1.5-2.6 3.5-2.6s3.5 1 3.5 2.6v.4H1.7v-.4z" fill="currentColor" />
        {/* Bottom-right person */}
        <circle cx="18.8" cy="15" r="2.1" fill="currentColor" />
        <path d="M15.3 20.4c0-1.6 1.5-2.6 3.5-2.6s3.5 1 3.5 2.6v.4h-7v-.4z" fill="currentColor" />
        {/* Connecting circle arcs */}
        <path d="M7.6 6.8a7 7 0 0 0-3 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M16.4 6.8a7 7 0 0 1 3 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M9.6 20.3a7.2 7.2 0 0 0 4.8 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const formatRelativeTime = (dateStr) => {
    if (!dateStr) return 'Recently';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return new Date(dateStr).toLocaleDateString();
};

const CATEGORY_VIEWS = {
    technical: {
        title: 'Technical Interview',
        setupType: 'Technical',
        description: 'DSA, System Design, and coding fundamentals',
        tags: ['Data Structures', 'Algorithms', 'System Design', 'OOP', 'Database'],
        icon: Code2,
        iconBg: 'bg-indigo-500/90',
        quickContext: '15-minute Quick Practice session focused on core DSA and coding fundamentals',
        fullContext: 'Full 30-45 minute technical interview simulation covering DSA, System Design, and architecture',
        emptyText: 'No technical sessions yet. Click Start Now to begin!',
        matches: (type = '') => {
            const t = type.toLowerCase();
            return !t.includes('hr') && !t.includes('behav') && !t.includes('project') && !t.includes('viva');
        },
    },
    behavioral: {
        title: 'HR & Behavioral',
        setupType: 'HR & Behavioral',
        description: 'Communication, situational awareness, and soft skills',
        tags: ['Leadership', 'Teamwork', 'Conflict Resolution', 'Career Goals', 'Strengths'],
        icon: Users,
        iconBg: 'bg-rose-500/90',
        quickContext: '15-minute Quick Practice session on behavioral and situational questions',
        fullContext: 'Full 30-45 minute HR & Behavioral interview simulation',
        emptyText: 'No HR & Behavioral sessions yet. Click Start Now to begin!',
        matches: (type = '') => {
            const t = type.toLowerCase();
            return t.includes('hr') || t.includes('behav');
        },
    },
    project: {
        title: 'Project Viva',
        setupType: 'Project Viva',
        description: 'Deep dive into your projects and practical experience',
        tags: ['Architecture', 'Decisions', 'Challenges', 'Tech Stack', 'Impact'],
        icon: Briefcase,
        iconBg: 'bg-purple-500/90',
        quickContext: '15-minute Quick Practice viva focused on project architecture and key decisions',
        fullContext: 'Full 30-45 minute Project Viva deep dive into architecture, challenges, and impact',
        emptyText: 'No Project Viva sessions yet. Click Start Now to begin!',
        matches: (type = '') => {
            const t = type.toLowerCase();
            return t.includes('project') || t.includes('viva');
        },
    },
};

const TECH_STACK_OPTIONS = [
    { id: 'JavaScript', category: 'Language', badge: 'JS', badgeBg: 'bg-amber-400 text-slate-950' },
    { id: 'React', category: 'Frontend', badge: '⚛', badgeBg: 'bg-sky-500/20 text-sky-400' },
    { id: 'Node.js', category: 'Backend', badge: 'JS', badgeBg: 'bg-emerald-500/20 text-emerald-400' },
    { id: 'Python', category: 'Language', badge: 'Py', badgeBg: 'bg-blue-500/20 text-amber-300' },
    { id: 'SQL', category: 'Database', badge: 'DB', badgeBg: 'bg-indigo-500/20 text-indigo-300' },
    { id: 'TypeScript', category: 'Language', badge: 'TS', badgeBg: 'bg-blue-600 text-white' },
    { id: 'DSA', category: 'Fundamentals', badge: '#', badgeBg: 'bg-rose-500/20 text-rose-300' },
    { id: 'System Design', category: 'Architecture', badge: 'SD', badgeBg: 'bg-amber-500/20 text-amber-300' },
    { id: 'Docker', category: 'DevOps', badge: 'DK', badgeBg: 'bg-cyan-500/20 text-cyan-300' },
    { id: 'AWS', category: 'Cloud', badge: '☁', badgeBg: 'bg-slate-200/15 text-white' },
    { id: 'MongoDB', category: 'Database', badge: 'MG', badgeBg: 'bg-emerald-500/20 text-emerald-300' },
    { id: 'Machine Learning', category: 'AI/ML', badge: 'AI', badgeBg: 'bg-purple-500/20 text-purple-300' },
];

const DIFFICULTY_OPTIONS = [
    { id: 'Easy', desc: 'Fundamentals & basics', accent: 'border-emerald-500/70 bg-emerald-500/10' },
    { id: 'Medium', desc: 'Practical application', accent: 'border-indigo-500/70 bg-indigo-500/10' },
    { id: 'Hard', desc: 'Advanced concepts', accent: 'border-rose-500/70 bg-rose-500/10' },
    { id: 'Adaptive', desc: 'AI adjusts difficulty', accent: 'border-purple-500/70 bg-purple-500/10' },
];

const GD_TOPICS = [
    'AI Replacing Entry-Level Jobs: Threat or Opportunity?',
    'Remote Work vs. In-Office Collaboration',
    'Startup Culture vs. Corporate Stability for Freshers',
    'Social Media Regulation: Safety vs. Free Speech',
];

const GD_PARTICIPANTS = [
    { name: 'Aarav', role: 'Analytical', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30', avatar: 'bg-sky-500' },
    { name: 'Maya', role: 'Pragmatic', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30', avatar: 'bg-rose-500' },
    { name: 'Kabir', role: 'Visionary', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30', avatar: 'bg-amber-500' },
];

const INTERVIEW_TYPES = [
    {
        id: 'technical',
        setupType: 'Technical',
        title: 'Technical Interview',
        duration: '30-45 min',
        description: 'DSA, System Design, and coding fundamentals',
        tags: ['Data Structures', 'Algorithms', 'System Design', '+2 more'],
        icon: Code2,
        iconBg: 'bg-indigo-500/90',
    },
    {
        id: 'behavioral',
        setupType: 'HR & Behavioral',
        title: 'HR & Behavioral',
        duration: '20-30 min',
        description: 'Communication, situational awareness, and soft skills',
        tags: ['Leadership', 'Teamwork', 'Conflict Resolution', '+2 more'],
        icon: Users,
        iconBg: 'bg-rose-500/90',
    },
    {
        id: 'project',
        setupType: 'Project Viva',
        title: 'Project Viva',
        duration: '25-40 min',
        description: 'Deep dive into your projects and practical experience',
        tags: ['Architecture', 'Decisions', 'Challenges', '+2 more'],
        icon: Briefcase,
        iconBg: 'bg-purple-500/90',
    },
];

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const [sidebarExpanded, setSidebarExpanded] = useState(false);
    const [activeSection, setActiveSection] = useState('overview');
    const [selectedTech, setSelectedTech] = useState('JavaScript');
    const [selectedDifficulty, setSelectedDifficulty] = useState('Easy');
    const [searchQuery, setSearchQuery] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [resumeInputText, setResumeInputText] = useState('');
    const [resumeFile, setResumeFile] = useState(null);
    const [matchLoading, setMatchLoading] = useState(false);
    const [matchError, setMatchError] = useState('');
    const [matchResult, setMatchResult] = useState(null);
    const [jobMatchStep, setJobMatchStep] = useState('overview');
    const [stepsBarExpanded, setStepsBarExpanded] = useState(true);
    const [resumePdfUrl, setResumePdfUrl] = useState(null);
    const [gdStage, setGdStage] = useState('setup');
    const [gdTopic, setGdTopic] = useState(GD_TOPICS[0]);
    const [gdPreviousTopics, setGdPreviousTopics] = useState(GD_TOPICS);
    const [gdTopicLoading, setGdTopicLoading] = useState(false);
    const [gdMessages, setGdMessages] = useState([]);
    const [gdInput, setGdInput] = useState('');
    const [gdLoading, setGdLoading] = useState(false);
    const [gdEvaluating, setGdEvaluating] = useState(false);
    const [gdError, setGdError] = useState('');
    const [gdEvaluation, setGdEvaluation] = useState(null);
    const [gdSpeakingSpeaker, setGdSpeakingSpeaker] = useState(null);
    const [gdMuted, setGdMuted] = useState(false);
    const [gdPaused, setGdPaused] = useState(false);
    const [gdShowTranscript, setGdShowTranscript] = useState(false);
    const gdContinueTimerRef = useRef(null);
    const gdWatchdogTimerRef = useRef(null);
    const gdUtteranceRef = useRef(null);
    const gdLiveRef = useRef(false);
    const gdHistoryRef = useRef([]);
    const gdTopicRef = useRef('');
    const gdPausedRef = useRef(false);
    const gdListeningRef = useRef(false);
    const gdMutedRef = useRef(false);
    const gdTranscriptRef = useRef('');
    const wasListeningRef = useRef(false);
    const { listen, stopListening, isListening, transcript, setTranscript } = useSpeech();

    useEffect(() => {
        gdMutedRef.current = gdMuted;
    }, [gdMuted]);

    useEffect(() => {
        gdTranscriptRef.current = transcript;
    }, [transcript]);

    useEffect(() => {
        gdLiveRef.current = activeSection === 'gd' && gdStage === 'live';
    }, [activeSection, gdStage]);

    useEffect(() => {
        gdHistoryRef.current = gdMessages;
    }, [gdMessages]);

    useEffect(() => {
        gdTopicRef.current = gdTopic;
    }, [gdTopic]);

    useEffect(() => {
        gdPausedRef.current = gdPaused;
    }, [gdPaused]);

    useEffect(() => {
        gdListeningRef.current = isListening;
    }, [isListening]);

    useEffect(() => {
        if (resumeFile && (resumeFile.type === 'application/pdf' || resumeFile.name?.toLowerCase().endsWith('.pdf'))) {
            const url = URL.createObjectURL(resumeFile);
            setResumePdfUrl(url);
            return () => URL.revokeObjectURL(url);
        }
        setResumePdfUrl(null);
    }, [resumeFile]);
    const [showAllActivity, setShowAllActivity] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const navigate = useNavigate();

    const user = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem('user')) || {};
        } catch {
            return {};
        }
    }, []);

    const userInitial = (user?.name?.[0] || user?.email?.[0] || 'U').toUpperCase();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const config = { headers: { Authorization: `Bearer ${token}` } };
                const [statsRes, interviewsRes] = await Promise.all([
                    axios.get(`${API_URL}/api/dashboard/stats`, config),
                    axios.get(`${API_URL}/api/dashboard/interviews`, config),
                ]);

                setStats(statsRes.data);
                setInterviews(interviewsRes.data);
            } catch (error) {
                console.error('Dashboard Error:', error);
                if (error.response?.status === 401 || error.response?.status === 403) {
                    localStorage.removeItem('token');
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handleViewReport = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/api/dashboard/interviews/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setSelectedInterview(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const clearGdTimer = () => {
        if (gdContinueTimerRef.current) {
            clearTimeout(gdContinueTimerRef.current);
            gdContinueTimerRef.current = null;
        }
        if (gdWatchdogTimerRef.current) {
            clearTimeout(gdWatchdogTimerRef.current);
            gdWatchdogTimerRef.current = null;
        }
    };

    const stopGdVoice = () => {
        clearGdTimer();
        gdUtteranceRef.current = null;
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setGdSpeakingSpeaker(null);
    };

    const scheduleNextAiPoint = () => {
        clearGdTimer();
        if (!gdLiveRef.current || gdPausedRef.current || gdListeningRef.current) return;
        gdContinueTimerRef.current = setTimeout(async () => {
            if (!gdLiveRef.current || gdPausedRef.current || gdListeningRef.current) return;
            try {
                const data = await callGdApi({
                    action: 'continue',
                    topic: gdTopicRef.current,
                    userName: user?.name?.split(' ')[0] || 'Candidate',
                    history: gdHistoryRef.current,
                });
                if (!gdLiveRef.current || gdPausedRef.current || gdListeningRef.current) return;
                const aiMsgs = data.messages || [];
                if (aiMsgs.length > 0) {
                    const nextHist = [...gdHistoryRef.current, ...aiMsgs];
                    gdHistoryRef.current = nextHist;
                    setGdMessages(nextHist);
                    speakGdMessages(aiMsgs);
                } else {
                    scheduleNextAiPoint();
                }
            } catch (err) {
                console.error('GD auto-continue error:', err.message);
                setTimeout(() => scheduleNextAiPoint(), 2500);
            }
        }, 1200);
    };

    const speakGdMessages = (msgs = []) => {
        if (!msgs.length) {
            scheduleNextAiPoint();
            return;
        }
        if (gdMutedRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
            scheduleNextAiPoint();
            return;
        }
        window.speechSynthesis.cancel();
        const pitchMap = { Aarav: 0.9, Maya: 1.18, Kabir: 0.98 };
        let idx = 0;

        const speakNext = () => {
            if (gdWatchdogTimerRef.current) {
                clearTimeout(gdWatchdogTimerRef.current);
                gdWatchdogTimerRef.current = null;
            }
            if (!gdLiveRef.current || gdPausedRef.current || gdListeningRef.current) {
                setGdSpeakingSpeaker(null);
                gdUtteranceRef.current = null;
                return;
            }
            if (idx >= msgs.length) {
                setGdSpeakingSpeaker(null);
                gdUtteranceRef.current = null;
                scheduleNextAiPoint();
                return;
            }
            const msg = msgs[idx++];
            setGdSpeakingSpeaker(msg.speaker);
            const utterance = new SpeechSynthesisUtterance(msg.content);
            gdUtteranceRef.current = utterance;
            utterance.rate = 1.05;
            utterance.pitch = pitchMap[msg.speaker] || 1.0;

            let advanced = false;
            const advance = () => {
                if (advanced) return;
                advanced = true;
                speakNext();
            };

            utterance.onend = advance;
            utterance.onerror = advance;
            // Safety watchdog in case Chrome stalls speechSynthesis.onend
            const estMs = Math.max(4000, msg.content.length * 85 + 2500);
            gdWatchdogTimerRef.current = setTimeout(advance, estMs);

            window.speechSynthesis.speak(utterance);
        };

        speakNext();
    };

    const callGdApi = async (payload) => {
        const token = localStorage.getItem('token');
        const res = await axios.post(`${API_URL}/api/gd/turn`, payload, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
    };

    const submitGdVoiceTurn = async (spokenText) => {
        const text = (spokenText || '').trim();
        if (!text || gdLoading) return;
        stopGdVoice();
        const candidateName = user?.name?.split(' ')[0] || 'You';
        const userMsg = { speaker: candidateName, role: 'You', content: text, isUser: true };
        const updatedHistory = [...gdHistoryRef.current, userMsg];
        gdHistoryRef.current = updatedHistory;
        setGdMessages(updatedHistory);
        setGdInput('');
        setGdLoading(true);
        setGdError('');
        try {
            const data = await callGdApi({
                action: 'turn',
                topic: gdTopic,
                userName: candidateName,
                userMessage: text,
                history: updatedHistory.slice(0, -1),
            });
            const aiMsgs = data.messages || [];
            const fullHist = [...updatedHistory, ...aiMsgs];
            gdHistoryRef.current = fullHist;
            setGdMessages(fullHist);
            speakGdMessages(aiMsgs);
        } catch (err) {
            setGdError(err.response?.data?.error || 'Failed to get AI participant response.');
        } finally {
            setGdLoading(false);
        }
    };

    useEffect(() => {
        if (activeSection === 'gd' && gdStage === 'live') {
            if (wasListeningRef.current && !isListening) {
                gdListeningRef.current = false;
                const spoken = (gdTranscriptRef.current || '').trim();
                setTranscript('');
                gdTranscriptRef.current = '';
                if (spoken) {
                    submitGdVoiceTurn(spoken);
                } else {
                    scheduleNextAiPoint();
                }
            }
        }
        wasListeningRef.current = isListening;
    }, [isListening, activeSection, gdStage]);

    useEffect(() => {
        return () => stopGdVoice();
    }, [activeSection]);

    const handleGenerateGdTopic = async () => {
        if (gdTopicLoading) return;
        setGdTopicLoading(true);
        setGdError('');
        try {
            const avoid = Array.from(new Set([...gdPreviousTopics, gdTopic].filter(Boolean)));
            const data = await callGdApi({
                action: 'topic',
                previousTopics: avoid,
            });
            if (data?.topic) {
                setGdTopic(data.topic);
                setGdPreviousTopics((prev) => [...prev, data.topic]);
            }
        } catch (err) {
            setGdError(err.response?.data?.error || 'Failed to generate a new GD topic.');
        } finally {
            setGdTopicLoading(false);
        }
    };

    const handleStartGd = async (e) => {
        e.preventDefault();
        if (!gdTopic.trim()) return;
        stopGdVoice();
        setGdPaused(false);
        gdPausedRef.current = false;
        gdLiveRef.current = true;
        setGdLoading(true);
        setGdError('');
        setGdEvaluation(null);
        try {
            const data = await callGdApi({
                action: 'start',
                topic: gdTopic,
                userName: user?.name || 'Candidate',
            });
            const aiMsgs = data.messages || [];
            gdHistoryRef.current = aiMsgs;
            setGdMessages(aiMsgs);
            setGdStage('live');
            gdLiveRef.current = true;
            speakGdMessages(aiMsgs);
        } catch (err) {
            setGdError(err.response?.data?.error || 'Failed to start Group Discussion.');
        } finally {
            setGdLoading(false);
        }
    };

    const handleSendGdPoint = async (e) => {
        e.preventDefault();
        await submitGdVoiceTurn(gdInput);
    };

    const handleEndGd = async () => {
        gdLiveRef.current = false;
        stopGdVoice();
        if (isListening) {
            stopListening();
        }
        setGdEvaluating(true);
        setGdLoading(true);
        setGdError('');
        try {
            const candidateName = user?.name?.split(' ')[0] || 'You';
            const data = await callGdApi({
                action: 'end',
                topic: gdTopic,
                userName: candidateName,
                history: gdHistoryRef.current.length ? gdHistoryRef.current : gdMessages,
            });
            setGdEvaluation(data.evaluation);
            setGdStage('report');
        } catch (err) {
            setGdError(err.response?.data?.error || 'Failed to evaluate Group Discussion.');
        } finally {
            setGdLoading(false);
            setGdEvaluating(false);
        }
    };

    const handleAnalyzeJobMatch = async (e) => {
        e.preventDefault();
        if (!jobDesc.trim() || (!resumeFile && !resumeInputText.trim())) {
            setMatchError('Please provide both a Job Description and a Resume (upload file or paste text).');
            return;
        }
        setMatchLoading(true);
        setMatchError('');
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('jobDescription', jobDesc);
            formData.append('resumeText', resumeInputText);
            if (resumeFile) {
                formData.append('resume', resumeFile);
            }
            const res = await axios.post(`${API_URL}/api/job-match/analyze`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });
            setMatchResult(res.data);
            setJobMatchStep('overview');
            if (res.data.extractedResumeText && !resumeInputText.trim()) {
                setResumeInputText(res.data.extractedResumeText);
            }
        } catch (err) {
            setMatchError(err.response?.data?.error || 'Failed to analyze job match. Please try again.');
        } finally {
            setMatchLoading(false);
        }
    };

    const metrics = useMemo(() => {
        const total = stats?.totalInterviews ?? interviews.length ?? 0;
        const completed = interviews.filter((i) => i.report && typeof i.report.overallScore === 'number');
        const avgScore = completed.length
            ? Math.round(completed.reduce((acc, i) => acc + i.report.overallScore, 0) / completed.length)
            : 0;

        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const thisWeekCount = interviews.filter((i) => new Date(i.createdAt).getTime() >= oneWeekAgo).length;

        const totalTurns = interviews.reduce((acc, i) => acc + (i.turns?.length || 0), 0);
        const getDurationMins = (i) => {
            if (i.turns && i.turns.length > 0 && i.createdAt) {
                const start = new Date(i.createdAt).getTime();
                const lastTurn = i.turns[i.turns.length - 1];
                const end = lastTurn?.timestamp ? new Date(lastTurn.timestamp).getTime() : start;
                return Math.max(5, Math.min(60, Math.round((end - start) / 60000)));
            }
            return i.report ? 20 : 5;
        };
        const totalMinutes = interviews.reduce((acc, i) => acc + getDurationMins(i), 0);
        const practiceHours = total > 0 ? (totalMinutes / 60).toFixed(1) : '0.0';

        let growth = 0;
        if (completed.length >= 2) {
            const latest = completed[0].report.overallScore;
            const oldest = completed[completed.length - 1].report.overallScore;
            growth = latest - oldest;
        }

        const avgSkill = (key) => {
            const vals = completed
                .map((i) => i.report?.skillScores?.[key])
                .filter((v) => typeof v === 'number');
            return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
        };

        const isTrendingUp = (key) => {
            if (completed.length < 2) return false;
            const latest = completed[0]?.report?.skillScores?.[key];
            const prev = completed[1]?.report?.skillScores?.[key];
            return typeof latest === 'number' && typeof prev === 'number' && latest > prev;
        };

        const skills = [
            { name: 'Problem Solving', value: avgSkill('problemSolving'), trending: isTrendingUp('problemSolving') },
            { name: 'Communication', value: avgSkill('communication'), trending: isTrendingUp('communication') },
            { name: 'Technical Depth', value: avgSkill('technical'), trending: isTrendingUp('technical') },
            { name: 'Clarity & Structure', value: avgSkill('clarity'), trending: isTrendingUp('clarity') },
            { name: 'Overall Readiness', value: avgScore, trending: growth > 0 },
        ];

        const latestStrength =
            completed[0]?.report?.keyStrengths?.[0] ||
            'Complete a mock interview to unlock personalized strength insights.';
        const topWeakness =
            stats?.topWeaknesses?.[0]?.text ||
            completed[0]?.report?.areasForImprovement?.[0] ||
            'Complete an interview to identify your top focus areas.';
        const nextStep =
            completed[0]?.report?.tips?.[0] ||
            'Schedule a full mock interview to simulate real conditions and test your readiness.';

        const getCategoryMetrics = (matcher) => {
            const list = interviews.filter((i) => matcher(i.type));
            const done = list.filter((i) => i.report && typeof i.report.overallScore === 'number');
            const avg = done.length
                ? Math.round(done.reduce((acc, i) => acc + i.report.overallScore, 0) / done.length)
                : 0;
            const improvement =
                done.length >= 2 ? done[0].report.overallScore - done[done.length - 1].report.overallScore : 0;
            return { list, completedCount: done.length, avgScore: avg, improvement };
        };

        const techMastery = {};
        TECH_STACK_OPTIONS.forEach((tech) => {
            const needle = tech.id.toLowerCase();
            const matching = completed.filter((i) => {
                const hay = `${i.role || ''} ${i.context || ''} ${i.jobDescription || ''}`.toLowerCase();
                return hay.includes(needle);
            });
            techMastery[tech.id] = matching.length
                ? Math.round(matching.reduce((acc, i) => acc + i.report.overallScore, 0) / matching.length)
                : 0;
        });

        return {
            total,
            completedCount: stats?.completedInterviews ?? completed.length,
            avgScore,
            thisWeekCount,
            practiceHours,
            growth,
            skills,
            latestStrength,
            topWeakness,
            nextStep,
            getCategoryMetrics,
            techMastery,
            getDurationMins,
        };
    }, [stats, interviews]);

    const filteredInterviews = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const list = q
            ? interviews.filter(
                  (i) =>
                      i.role?.toLowerCase().includes(q) ||
                      i.type?.toLowerCase().includes(q) ||
                      i.report?.verdict?.toLowerCase().includes(q)
              )
            : interviews;
        return showAllActivity ? list : list.slice(0, 4);
    }, [interviews, searchQuery, showAllActivity]);

    const activeCategory = CATEGORY_VIEWS[activeSection] || null;
    const categoryMetrics = useMemo(() => {
        if (!activeCategory) return null;
        return metrics.getCategoryMetrics(activeCategory.matches);
    }, [activeCategory, metrics]);

    const filteredCategoryInterviews = useMemo(() => {
        if (!categoryMetrics) return [];
        const q = searchQuery.trim().toLowerCase();
        const list = categoryMetrics.list;
        return q
            ? list.filter(
                  (i) =>
                      i.role?.toLowerCase().includes(q) ||
                      i.type?.toLowerCase().includes(q) ||
                      i.report?.verdict?.toLowerCase().includes(q)
              )
            : list;
    }, [categoryMetrics, searchQuery]);

    const getInterviewStyle = (type = '') => {
        const t = type.toLowerCase();
        if (t.includes('hr') || t.includes('behav')) {
            return { icon: Users, bg: 'bg-rose-500/90' };
        }
        if (t.includes('project') || t.includes('viva')) {
            return { icon: Briefcase, bg: 'bg-purple-500/90' };
        }
        return { icon: Code2, bg: 'bg-indigo-500/90' };
    };

    const navItems = [
        { id: 'overview', label: 'Dashboard', icon: LayoutGrid, active: activeSection === 'overview', onClick: () => { setActiveSection('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'tech', label: 'Technical', icon: Code2, active: activeSection === 'technical', onClick: () => { setActiveSection('technical'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'behavioral', label: 'HR & Behavioral', icon: Users, active: activeSection === 'behavioral', onClick: () => { setActiveSection('behavioral'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'project', label: 'Project Viva', icon: Briefcase, active: activeSection === 'project', onClick: () => { setActiveSection('project'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'analytics', label: 'Group Discussion', icon: GroupDiscussionIcon, active: activeSection === 'gd', onClick: () => { setActiveSection('gd'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'templates', label: 'Tech Stack Eval', icon: Layers, active: activeSection === 'techstack', onClick: () => { setActiveSection('techstack'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'reports', label: 'Job Match', icon: FileText, active: activeSection === 'jobmatch', onClick: () => { setActiveSection('jobmatch'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'settings', label: 'Account', icon: Settings, onClick: () => setShowUserMenu((v) => !v) },
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09090f] flex items-center justify-center text-slate-400">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    <span>Loading dashboard...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090f] text-slate-100 flex">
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

            {/* Left Sidebar */}
            <aside
                className={`sticky top-0 h-screen bg-[#0c0d14] border-r border-white/[0.06] flex flex-col justify-between py-4 transition-all duration-300 ease-out z-40 shrink-0 ${
                    sidebarExpanded ? 'w-52 px-3' : 'w-[68px] items-center'
                }`}
            >
                <div className="w-full flex flex-col items-center">
                    {/* Brand Logo + Collapse Toggle */}
                    <div className={`w-full flex items-center mb-6 relative ${sidebarExpanded ? 'justify-between px-1' : 'justify-center'}`}>
                        <button
                            onClick={() => navigate('/')}
                            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0"
                            title="AI Interviewer"
                        >
                            <Sparkles className="w-5 h-5 text-white" />
                        </button>
                        {sidebarExpanded && (
                            <span className="font-semibold text-sm text-white truncate ml-2.5 mr-auto">AI Interviewer</span>
                        )}
                        <button
                            onClick={() => setSidebarExpanded((prev) => !prev)}
                            className="absolute -right-3.5 top-8 w-6 h-6 rounded-full bg-[#181924] border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/25 transition-colors shadow-md"
                            title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
                        >
                            {sidebarExpanded ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                    </div>

                    {/* Nav Icons */}
                    <nav className={`w-full flex flex-col gap-2 ${sidebarExpanded ? '' : 'items-center'}`}>
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <motion.button
                                    key={item.id}
                                    onClick={item.onClick}
                                    title={item.label}
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.95 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    className={`relative flex items-center gap-3 rounded-xl transition-colors duration-200 ${
                                        sidebarExpanded ? 'w-full px-3 py-2.5' : 'w-10 h-10 justify-center'
                                    } ${
                                        item.active
                                            ? 'text-indigo-400'
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                                    }`}
                                >
                                    {item.active && (
                                        <motion.span
                                            layoutId="sidebarActiveBg"
                                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                            className="absolute inset-0 rounded-xl bg-indigo-500/15 border border-indigo-500/30"
                                        />
                                    )}
                                    <Icon className="w-[18px] h-[18px] shrink-0 relative z-10" />
                                    {sidebarExpanded && <span className="text-sm font-medium truncate relative z-10">{item.label}</span>}
                                </motion.button>
                            );
                        })}
                    </nav>
                </div>

                {/* User Avatar Bottom */}
                <div className="relative w-full flex justify-center">
                    <button
                        onClick={() => setShowUserMenu((v) => !v)}
                        className={`flex items-center gap-3 rounded-xl transition-colors ${
                            sidebarExpanded ? 'w-full px-2 py-2 hover:bg-white/[0.04]' : 'justify-center'
                        }`}
                        title={user?.name || user?.email || 'Account'}
                    >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                            {userInitial}
                        </div>
                        {sidebarExpanded && (
                            <div className="text-left overflow-hidden">
                                <p className="text-xs font-medium text-white truncate">{user?.name || 'User'}</p>
                                <p className="text-[11px] text-slate-400 truncate">{user?.email || ''}</p>
                            </div>
                        )}
                    </button>

                    {showUserMenu && (
                        <div className="absolute bottom-12 left-2 w-56 bg-[#151622] border border-white/10 rounded-xl p-3 shadow-2xl z-50">
                            <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/[0.07]">
                                <div className="overflow-hidden">
                                    <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
                                    <p className="text-xs text-slate-400 truncate">{user?.email || ''}</p>
                                </div>
                                <button onClick={() => setShowUserMenu(false)} className="text-slate-500 hover:text-white">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Header (hidden during Job Match results view for full-screen workspace) */}
                {!(activeSection === 'jobmatch' && matchResult) && (
                <header className="sticky top-0 z-30 h-16 bg-[#09090f]/85 backdrop-blur-md border-b border-white/[0.06] px-6 md:px-8 flex items-center justify-between gap-4">
                    <div className="relative w-full max-w-xs sm:max-w-sm">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search interviews, reports..."
                            className="w-full bg-[#13141f] border border-white/[0.08] rounded-xl py-2 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                        />
                    </div>

                    <div className="flex items-center gap-3 relative">
                        <button
                            onClick={() => setShowNotifications((v) => !v)}
                            className="w-9 h-9 rounded-xl bg-[#13141f] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white transition-colors relative"
                            title="Notifications"
                        >
                            <Bell className="w-4 h-4" />
                            <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2" />
                        </button>

                        {showNotifications && (
                            <div className="absolute right-0 top-12 w-72 bg-[#151622] border border-white/10 rounded-xl p-4 shadow-2xl z-50">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-semibold text-white">Notifications</span>
                                    <button onClick={() => setShowNotifications(false)} className="text-slate-500 hover:text-white">
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    {metrics.total > 0
                                        ? `You have completed ${metrics.completedCount} of ${metrics.total} mock interviews. Keep up the momentum!`
                                        : 'Welcome! Start your first AI mock interview to receive personalized feedback.'}
                                </p>
                            </div>
                        )}

                        <button
                            onClick={() => navigate('/setup')}
                            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all shrink-0"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>New Interview</span>
                        </button>
                    </div>
                </header>
                )}

                {/* Page Body */}
                <AnimatePresence mode="wait">
                {activeCategory && categoryMetrics ? (
                    <motion.main
                        key={activeSection}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="p-6 md:p-8 max-w-[1400px] w-full mx-auto space-y-6"
                    >
                        {/* Category Hero Card */}
                        {(() => {
                            const CatIcon = activeCategory.icon;
                            return (
                                <section className="rounded-2xl bg-gradient-to-r from-[#17162b] via-[#1b1834] to-[#12131c] border border-white/[0.08] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex items-start gap-5">
                                        <div className={`w-14 h-14 rounded-2xl ${activeCategory.iconBg} flex items-center justify-center text-white shadow-lg shrink-0`}>
                                            <CatIcon className="w-7 h-7" />
                                        </div>
                                        <div>
                                            <h1 className="text-2xl font-bold text-white mb-1">{activeCategory.title}</h1>
                                            <p className="text-sm text-slate-400 mb-3.5">{activeCategory.description}</p>
                                            <div className="flex flex-wrap gap-2">
                                                {activeCategory.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="text-xs px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => navigate('/setup', { state: { interviewType: activeCategory.setupType } })}
                                        className="bg-[#7b6ef6] hover:bg-[#6d5ff0] text-white font-medium text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all self-start md:self-center shrink-0"
                                    >
                                        <Play className="w-4 h-4" />
                                        <span>Start Now</span>
                                    </button>
                                </section>
                            );
                        })()}

                        {/* 3 Stats Cards */}
                        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {[
                                { value: categoryMetrics.completedCount, label: 'Sessions Completed' },
                                { value: `${categoryMetrics.avgScore}%`, label: 'Average Score' },
                                {
                                    value: `${categoryMetrics.improvement >= 0 ? '+' : ''}${categoryMetrics.improvement}%`,
                                    label: 'Improvement',
                                },
                            ].map((stat) => (
                                <div
                                    key={stat.label}
                                    className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 text-center"
                                >
                                    <div className="text-3xl font-bold text-[#818cf8] mb-1.5">{stat.value}</div>
                                    <div className="text-xs text-slate-400">{stat.label}</div>
                                </div>
                            ))}
                        </section>

                        {/* Quick Practice & Full Interview Cards */}
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 flex flex-col justify-between">
                                <div>
                                    <h2 className="text-base font-semibold text-white mb-2">Quick Practice</h2>
                                    <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                                        15-minute focused session on specific topics. Great for daily practice.
                                    </p>
                                </div>
                                <button
                                    onClick={() =>
                                        navigate('/setup', {
                                            state: {
                                                interviewType: activeCategory.setupType,
                                                context: activeCategory.quickContext,
                                            },
                                        })
                                    }
                                    className="self-start bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-colors"
                                >
                                    Start Quick Session
                                </button>
                            </div>

                            <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 flex flex-col justify-between">
                                <div>
                                    <h2 className="text-base font-semibold text-white mb-2">Full Interview</h2>
                                    <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                                        Complete 30-45 minute session simulating a real interview experience.
                                    </p>
                                </div>
                                <button
                                    onClick={() =>
                                        navigate('/setup', {
                                            state: {
                                                interviewType: activeCategory.setupType,
                                                context: activeCategory.fullContext,
                                            },
                                        })
                                    }
                                    className="self-start bg-[#7b6ef6] hover:bg-[#6d5ff0] text-white text-xs font-medium px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all"
                                >
                                    Start Full Interview
                                </button>
                            </div>
                        </section>

                        {/* Past Sessions */}
                        <section className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6">
                            <h2 className="text-base font-semibold text-white mb-4">Past Sessions</h2>

                            <div className="space-y-3">
                                {filteredCategoryInterviews.length > 0 ? (
                                    filteredCategoryInterviews.map((interview, index) => {
                                        const hasReport = Boolean(interview.report);
                                        const prev = filteredCategoryInterviews[index + 1];
                                        const delta =
                                            hasReport && prev?.report
                                                ? interview.report.overallScore - prev.report.overallScore
                                                : null;

                                        return (
                                            <div
                                                key={interview._id}
                                                className="bg-[#181924] hover:bg-[#1e202e] border border-white/[0.05] rounded-xl p-4 flex items-center justify-between gap-4 transition-all"
                                            >
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.06] flex items-center justify-center text-xs font-medium text-slate-400 shrink-0">
                                                        #{index + 1}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-sm font-medium text-white truncate">
                                                            {interview.role || `Session ${index + 1}`}
                                                        </h4>
                                                        <p className="text-xs text-slate-400">
                                                            {formatRelativeTime(interview.createdAt)} • {metrics.getDurationMins(interview)} min
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4 shrink-0">
                                                    {hasReport ? (
                                                        <div className="text-right">
                                                            <div className="text-sm font-semibold text-white">
                                                                {interview.report.overallScore}%
                                                            </div>
                                                            {delta !== null && (
                                                                <div
                                                                    className={`text-[11px] font-medium ${
                                                                        delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                                                    }`}
                                                                >
                                                                    {delta >= 0 ? `+${delta}%` : `${delta}%`}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                                                            In Progress
                                                        </span>
                                                    )}

                                                    <button
                                                        onClick={() => handleViewReport(interview._id)}
                                                        className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
                                                    >
                                                        View Report
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="text-center py-10 text-slate-500 text-sm">
                                        {searchQuery ? 'No sessions match your search.' : activeCategory.emptyText}
                                    </div>
                                )}
                            </div>
                        </section>
                    </motion.main>
                ) : activeSection === 'techstack' ? (
                    <motion.main
                        key="techstack"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="p-6 md:p-8 max-w-[1400px] w-full mx-auto space-y-8"
                    >
                        {/* Centered Header */}
                        <section className="text-center pt-2 pb-1">
                            <div className="w-14 h-14 rounded-2xl bg-[#7b6ef6] flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 mx-auto mb-4">
                                <Layers className="w-7 h-7" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Tech Stack Evaluation</h1>
                            <p className="text-sm text-slate-400 max-w-lg mx-auto">
                                Quick, focused assessment of your technical knowledge. Choose a technology and difficulty to begin.
                            </p>
                        </section>

                        {/* Select Technology */}
                        <section>
                            <h2 className="text-sm font-semibold text-white mb-4">Select Technology</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                                {TECH_STACK_OPTIONS.map((tech) => {
                                    const isSelected = selectedTech === tech.id;
                                    const mastery = metrics.techMastery[tech.id] || 0;
                                    return (
                                        <button
                                            key={tech.id}
                                            type="button"
                                            onClick={() => setSelectedTech(tech.id)}
                                            className={`text-center rounded-2xl p-4 border transition-all flex flex-col items-center ${
                                                isSelected
                                                    ? 'bg-indigo-500/10 border-indigo-500 shadow-lg shadow-indigo-500/15'
                                                    : 'bg-[#12131c] border-white/[0.07] hover:border-white/20'
                                            }`}
                                        >
                                            <div
                                                className={`w-9 h-9 rounded-xl ${tech.badgeBg} flex items-center justify-center text-xs font-bold mb-3`}
                                            >
                                                {tech.badge}
                                            </div>
                                            <div className="text-sm font-semibold text-white mb-0.5">{tech.id}</div>
                                            <div className="text-[11px] text-slate-400 mb-3">{tech.category}</div>
                                            <div className="w-full h-1.5 rounded-full bg-[#1d1e2c] overflow-hidden mb-1.5">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                                                    style={{ width: `${mastery}%` }}
                                                />
                                            </div>
                                            <div className="text-[11px] text-slate-500">{mastery}% mastery</div>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Select Difficulty */}
                        <section>
                            <h2 className="text-sm font-semibold text-white mb-4">Select Difficulty</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {DIFFICULTY_OPTIONS.map((diff) => {
                                    const isSelected = selectedDifficulty === diff.id;
                                    return (
                                        <button
                                            key={diff.id}
                                            type="button"
                                            onClick={() => setSelectedDifficulty(diff.id)}
                                            className={`text-left rounded-2xl p-4 border transition-all ${
                                                isSelected
                                                    ? diff.accent
                                                    : 'bg-[#12131c] border-white/[0.07] hover:border-white/20'
                                            }`}
                                        >
                                            <div className="text-sm font-semibold text-white mb-1">{diff.id}</div>
                                            <div className="text-xs text-slate-400">{diff.desc}</div>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Start Evaluation CTA */}
                        <div className="flex justify-center pt-2">
                            <button
                                onClick={() =>
                                    navigate('/setup', {
                                        state: {
                                            interviewType: 'Technical',
                                            context: `Tech Stack Evaluation: ${selectedTech} (${selectedDifficulty} difficulty). Focus specifically on ${selectedTech} concepts, best practices, and problem solving.`,
                                        },
                                    })
                                }
                                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-medium text-sm px-7 py-3.5 rounded-xl flex items-center gap-2.5 shadow-lg shadow-indigo-500/25 transition-all"
                            >
                                <Sparkles className="w-4 h-4" />
                                <span>Start {selectedTech} Evaluation ({selectedDifficulty})</span>
                            </button>
                        </div>
                    </motion.main>
                ) : activeSection === 'jobmatch' ? (
                    <motion.main
                        key="jobmatch"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className={`${matchResult ? 'p-3 md:p-4 pb-3 space-y-3' : 'p-6 md:p-8 space-y-6'} max-w-[1440px] w-full mx-auto`}
                    >
                        {/* Header (shown on input screen only) */}
                        {!matchResult && (
                            <section className="rounded-2xl bg-gradient-to-r from-[#17162b] via-[#1b1834] to-[#12131c] border border-white/[0.08] p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-[#7b6ef6] flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-white mb-1">Job Match & ATS Optimizer</h1>
                                        <p className="text-sm text-slate-400">
                                            Compare your resume against any job description and optimize it step-by-step for maximum ATS score.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Input Form (shown before analysis or when editing) */}
                        {!matchResult && (
                        <form onSubmit={handleAnalyzeJobMatch} className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Job Description */}
                                <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 flex flex-col">
                                    <label className="text-sm font-semibold text-white mb-1.5">Job Description</label>
                                    <p className="text-xs text-slate-400 mb-3">Paste the target role requirements and responsibilities.</p>
                                    <textarea
                                        value={jobDesc}
                                        onChange={(e) => setJobDesc(e.target.value)}
                                        placeholder="Paste the full Job Description here..."
                                        className="flex-1 min-h-[240px] w-full bg-[#181924] border border-white/[0.08] rounded-xl p-4 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 resize-none"
                                    />
                                </div>

                                {/* Candidate Resume */}
                                <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 flex flex-col">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-sm font-semibold text-white">Candidate Resume</label>
                                        {interviews.find((i) => i.resumeText && i.resumeText !== 'Mock Upload') && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const latestWithResume = interviews.find(
                                                        (i) => i.resumeText && i.resumeText !== 'Mock Upload'
                                                    );
                                                    if (latestWithResume) {
                                                        setResumeFile(null);
                                                        setResumeInputText(latestWithResume.resumeText);
                                                    }
                                                }}
                                                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                                            >
                                                Load from last interview
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-400 mb-3">Upload PDF/DOCX/TXT or paste your resume text below.</p>

                                    <label className="mb-3 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#181924] border border-dashed border-white/15 hover:border-indigo-500/50 cursor-pointer transition-colors">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <UploadCloud className="w-4 h-4 text-indigo-400 shrink-0" />
                                            <span className="text-xs text-slate-300 truncate">
                                                {resumeFile ? resumeFile.name : 'Upload resume file (.pdf, .docx, .txt)'}
                                            </span>
                                        </div>
                                        {resumeFile && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setResumeFile(null);
                                                }}
                                                className="text-xs text-slate-400 hover:text-white"
                                            >
                                                Clear
                                            </button>
                                        )}
                                        <input
                                            type="file"
                                            accept=".pdf,.docx,.txt"
                                            className="hidden"
                                            onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                                        />
                                    </label>

                                    <textarea
                                        value={resumeInputText}
                                        onChange={(e) => setResumeInputText(e.target.value)}
                                        placeholder="...or paste your resume text here"
                                        className="flex-1 min-h-[185px] w-full bg-[#181924] border border-white/[0.08] rounded-xl p-4 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 resize-none"
                                    />
                                </div>
                            </div>

                            {matchError && (
                                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{matchError}</span>
                                </div>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={matchLoading}
                                    className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 disabled:opacity-60 text-white font-medium text-sm px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
                                >
                                    {matchLoading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span>Analyzing ATS Match...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4" />
                                            <span>Analyze Job Match & ATS Score</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                        )}

                        {/* Analysis Results */}
                        {matchResult && (() => {
                            const matchPct = matchResult.matchPercentage ?? matchResult.atsScore ?? 0;
                            const fitVerdict =
                                matchResult.fitVerdict ||
                                (matchPct >= 80 ? 'Strong Match' : matchPct >= 65 ? 'Good Fit' : matchPct >= 45 ? 'Moderate Fit' : 'Needs Work');
                            const fitColor =
                                matchPct >= 80
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : matchPct >= 65
                                    ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                                    : matchPct >= 45
                                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

                            const allChanges = matchResult.changes || [];
                            const filterBySection = (keywords) =>
                                allChanges.filter((c) =>
                                    keywords.some((kw) => (c.section || '').toLowerCase().includes(kw))
                                );

                            const summaryChanges = filterBySection(['summary', 'objective', 'profile']);
                            const skillsChanges = filterBySection(['skill', 'tech', 'competenc']);
                            const experienceChanges = filterBySection(['experience', 'work', 'employment', 'internship']);
                            const projectChanges = filterBySection(['project', 'education', 'certif']);

                            const steps = [
                                { id: 'overview', num: 1, label: 'Job Fit & Keywords', count: (matchResult.missingKeywords?.length || 0) },
                                { id: 'summary', num: 2, label: 'Summary Alignment', count: summaryChanges.length },
                                { id: 'skills', num: 3, label: 'Skills Matching', count: skillsChanges.length },
                                { id: 'experience', num: 4, label: 'Experience Section', count: experienceChanges.length },
                                { id: 'projects', num: 5, label: 'Project Alignment', count: projectChanges.length },
                                {
                                    id: 'words',
                                    num: 6,
                                    label: 'Word Upgrades & Tips',
                                    count: (matchResult.wordReplacements?.length || 0) + (matchResult.formattingTips?.length || 0),
                                },
                            ];

                            const activeStepIndex = steps.findIndex((s) => s.id === jobMatchStep);

                            const renderChangeCards = (list, emptyMsg) =>
                                list.length > 0 ? (
                                    <div className="space-y-3">
                                        {list.map((change, idx) => {
                                            const badgeStyles = {
                                                ADD: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                                                MODIFY: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
                                                REMOVE: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
                                                REPLACE: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                                            };
                                            const actionKey = (change.action || 'MODIFY').toUpperCase();
                                            return (
                                                <div
                                                    key={idx}
                                                    className="bg-[#181924] border border-white/[0.06] rounded-xl p-4 space-y-2.5"
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <span
                                                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                                                badgeStyles[actionKey] || badgeStyles.MODIFY
                                                            }`}
                                                        >
                                                            {actionKey}
                                                        </span>
                                                        <span className="text-xs font-medium text-slate-300">{change.section}</span>
                                                    </div>

                                                    {change.currentText && change.currentText !== 'Not present' && (
                                                        <div className="text-xs text-rose-300/90 bg-rose-500/5 border border-rose-500/15 rounded-lg p-2.5">
                                                            <span className="font-semibold text-rose-400">Current: </span>
                                                            {change.currentText}
                                                        </div>
                                                    )}

                                                    {change.suggestedText && (
                                                        <div className="text-xs text-emerald-300/95 bg-emerald-500/5 border border-emerald-500/15 rounded-lg p-2.5">
                                                            <span className="font-semibold text-emerald-400">Suggested: </span>
                                                            {change.suggestedText}
                                                        </div>
                                                    )}

                                                    <p className="text-xs text-slate-400">{change.reason}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-xs text-slate-400 bg-[#181924] border border-white/[0.05] rounded-xl">
                                        {emptyMsg}
                                    </div>
                                );

                            return (
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-3"
                            >
                                {/* 1. Compact One-Line Score & Fit Bar */}
                                <section className="bg-[#12131c] border border-white/[0.08] rounded-2xl px-5 py-4 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
                                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-[11px] uppercase tracking-wider text-slate-400">Current ATS</span>
                                            <span className="text-2xl font-bold text-indigo-400">{matchResult.atsScore}%</span>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
                                            <ArrowRight className="w-4 h-4 text-slate-500" />
                                            <span>+{Math.max(0, (matchResult.projectedScore || 0) - (matchResult.atsScore || 0))}%</span>
                                        </div>

                                        <div className="flex items-center gap-2.5">
                                            <span className="text-[11px] uppercase tracking-wider text-slate-400">Updated ATS</span>
                                            <span className="text-2xl font-bold text-emerald-400">{matchResult.projectedScore}%</span>
                                        </div>

                                        <div className="h-6 w-px bg-white/10 hidden sm:block" />

                                        <div className="flex items-center gap-2.5">
                                            <span className="text-[11px] uppercase tracking-wider text-slate-400">Match</span>
                                            <span className="text-xl font-bold text-white">{matchPct}%</span>
                                            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${fitColor}`}>
                                                {fitVerdict}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-xs text-slate-400 truncate max-w-md hidden xl:block" title={matchResult.fitRecommendation || matchResult.matchSummary}>
                                        {matchResult.fitRecommendation || matchResult.matchSummary}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => setMatchResult(null)}
                                        className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-medium px-3.5 py-2 rounded-xl transition-colors shrink-0 ml-auto"
                                    >
                                        Edit Inputs
                                    </button>
                                </section>

                                {/* 2. Workspace: Collapsible Optimization Steps Bar (Left) + Active Step & Resume PDF (Right) */}
                                <section className="flex flex-col lg:flex-row gap-4 items-stretch">
                                    {/* Left Collapsible Optimization Steps Bar */}
                                    <div
                                        className={`bg-[#12131c] border border-white/[0.07] rounded-2xl py-4 flex flex-col justify-between transition-all duration-300 ease-out shrink-0 relative lg:h-[calc(100vh-116px)] ${
                                            stepsBarExpanded ? 'w-full lg:w-60 px-3' : 'w-full lg:w-[68px] px-2 items-center'
                                        }`}
                                    >
                                        <div className="w-full">
                                            <div
                                                className={`flex items-center mb-3 pb-2.5 border-b border-white/[0.06] ${
                                                    stepsBarExpanded ? 'justify-between px-2' : 'justify-center'
                                                }`}
                                            >
                                                {stepsBarExpanded && (
                                                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                        Optimization Steps
                                                    </h3>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => setStepsBarExpanded((v) => !v)}
                                                    title={stepsBarExpanded ? 'Collapse steps' : 'Expand steps'}
                                                    className="w-6 h-6 rounded-full bg-[#181924] border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/25 transition-colors"
                                                >
                                                    {stepsBarExpanded ? (
                                                        <ChevronLeft className="w-3.5 h-3.5" />
                                                    ) : (
                                                        <ChevronRight className="w-3.5 h-3.5" />
                                                    )}
                                                </button>
                                            </div>

                                            <div className={`flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible ${stepsBarExpanded ? '' : 'items-center'}`}>
                                                {steps.map((step) => {
                                                    const isActive = jobMatchStep === step.id;
                                                    return (
                                                        <motion.button
                                                            key={step.id}
                                                            type="button"
                                                            onClick={() => setJobMatchStep(step.id)}
                                                            title={step.label}
                                                            whileHover={{ scale: 1.03 }}
                                                            whileTap={{ scale: 0.96 }}
                                                            className={`relative flex items-center gap-3 rounded-xl text-left transition-colors shrink-0 ${
                                                                stepsBarExpanded
                                                                    ? 'w-auto lg:w-full justify-between px-3 py-2.5'
                                                                    : 'w-10 h-10 justify-center'
                                                            } ${
                                                                isActive
                                                                    ? 'text-white'
                                                                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                                                            }`}
                                                        >
                                                            {isActive && (
                                                                <motion.span
                                                                    layoutId="jobMatchStepActiveBg"
                                                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                                                    className="absolute inset-0 rounded-xl bg-indigo-500/15 border border-indigo-500/35"
                                                                />
                                                            )}
                                                            <div className="flex items-center gap-2.5 min-w-0 relative z-10">
                                                                <span
                                                                    className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                                                                        isActive
                                                                            ? 'bg-indigo-500 text-white'
                                                                            : 'bg-white/[0.07] text-slate-400'
                                                                    }`}
                                                                >
                                                                    {step.num}
                                                                </span>
                                                                {stepsBarExpanded && (
                                                                    <span className="text-xs font-medium truncate">{step.label}</span>
                                                                )}
                                                            </div>
                                                            {stepsBarExpanded && (
                                                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 shrink-0 relative z-10">
                                                                    {step.count}
                                                                </span>
                                                            )}
                                                        </motion.button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Step Navigation inside Optimization Steps Bar */}
                                        <div className={`pt-3 mt-3 border-t border-white/[0.06] w-full flex ${stepsBarExpanded ? 'items-center gap-2' : 'flex-col items-center gap-1.5'}`}>
                                            <button
                                                type="button"
                                                disabled={activeStepIndex === 0}
                                                onClick={() => setJobMatchStep(steps[activeStepIndex - 1].id)}
                                                title="Previous Step"
                                                className={`${
                                                    stepsBarExpanded ? 'flex-1 px-2.5 py-2' : 'w-10 h-9 flex items-center justify-center'
                                                } rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-slate-200 transition-colors`}
                                            >
                                                {stepsBarExpanded ? 'Prev' : '↑'}
                                            </button>
                                            <button
                                                type="button"
                                                disabled={activeStepIndex === steps.length - 1}
                                                onClick={() => setJobMatchStep(steps[activeStepIndex + 1].id)}
                                                title="Next Step"
                                                className={`${
                                                    stepsBarExpanded ? 'flex-[2] px-3 py-2' : 'w-10 h-9 flex items-center justify-center'
                                                } rounded-xl text-xs font-medium bg-[#7b6ef6] hover:bg-[#6d5ff0] disabled:opacity-35 text-white transition-colors`}
                                            >
                                                {stepsBarExpanded ? 'Next Step' : '↓'}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right Content: Active Step Suggestions + Resume PDF (Top) & Job Description (Bottom) */}
                                    <div className="flex-1 min-w-0 space-y-4">
                                        {/* Top Row: Active Step Suggestions (Left) & Resume PDF Format (Right) */}
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                                            {/* Active Step Suggestions Panel */}
                                            <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-5 flex flex-col lg:h-[calc(100vh-116px)] overflow-hidden">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={jobMatchStep}
                                                initial={{ opacity: 0, x: 8 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -8 }}
                                                transition={{ duration: 0.18 }}
                                                className="space-y-4 flex-1 overflow-y-auto pr-1"
                                            >
                                                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                                                    <h3 className="text-base font-semibold text-white">
                                                        Step {activeStepIndex + 1}: {steps[activeStepIndex]?.label}
                                                    </h3>
                                                    <span className="text-xs text-slate-400">
                                                        {activeStepIndex + 1} of {steps.length}
                                                    </span>
                                                </div>

                                                {jobMatchStep === 'overview' && (
                                                    <div className="space-y-5">
                                                        <p className="text-sm text-slate-300 leading-relaxed bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                                            {matchResult.matchSummary}
                                                        </p>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                                                <h4 className="text-xs font-semibold text-emerald-400 mb-3 flex items-center gap-1.5">
                                                                    <CheckCircle2 className="w-4 h-4" />
                                                                    Matched Keywords ({matchResult.matchedKeywords?.length || 0})
                                                                </h4>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {matchResult.matchedKeywords?.map((kw, idx) => (
                                                                        <span
                                                                            key={idx}
                                                                            className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                                                                        >
                                                                            {kw}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                                                <h4 className="text-xs font-semibold text-rose-400 mb-3 flex items-center gap-1.5">
                                                                    <AlertCircle className="w-4 h-4" />
                                                                    Missing Keywords ({matchResult.missingKeywords?.length || 0})
                                                                </h4>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {matchResult.missingKeywords?.map((kw, idx) => (
                                                                        <span
                                                                            key={idx}
                                                                            className="text-[11px] px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25"
                                                                        >
                                                                            + {kw}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {jobMatchStep === 'summary' &&
                                                    renderChangeCards(
                                                        summaryChanges,
                                                        'Your professional summary is already well-aligned with this job description.'
                                                    )}

                                                {jobMatchStep === 'skills' && (
                                                    <div className="space-y-4">
                                                        {matchResult.missingKeywords?.length > 0 && (
                                                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                                                <h4 className="text-xs font-semibold text-rose-400 mb-2.5">
                                                                    Recommended Skills to Add
                                                                </h4>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {matchResult.missingKeywords.map((kw, idx) => (
                                                                        <span
                                                                            key={idx}
                                                                            className="text-[11px] px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25"
                                                                        >
                                                                            + {kw}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {renderChangeCards(
                                                            skillsChanges,
                                                            'No extra structural changes needed in your Skills section beyond adding any missing keywords above.'
                                                        )}
                                                    </div>
                                                )}

                                                {jobMatchStep === 'experience' &&
                                                    renderChangeCards(
                                                        experienceChanges,
                                                        'No specific changes suggested for the Experience section.'
                                                    )}

                                                {jobMatchStep === 'projects' &&
                                                    renderChangeCards(
                                                        projectChanges,
                                                        'No specific changes suggested for Projects or Education.'
                                                    )}

                                                {jobMatchStep === 'words' && (
                                                    <div className="space-y-5">
                                                        <div>
                                                            <h4 className="text-xs font-semibold text-slate-300 mb-3">
                                                                Word & Phrase Replacements
                                                            </h4>
                                                            {matchResult.wordReplacements?.length > 0 ? (
                                                                <div className="space-y-2.5">
                                                                    {matchResult.wordReplacements.map((wr, idx) => (
                                                                        <div
                                                                            key={idx}
                                                                            className="bg-[#181924] border border-white/[0.05] rounded-xl p-3.5 text-xs space-y-1.5"
                                                                        >
                                                                            <div className="flex flex-wrap items-center gap-2">
                                                                                <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 line-through">
                                                                                    {wr.from}
                                                                                </span>
                                                                                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                                                                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-medium">
                                                                                    {wr.to}
                                                                                </span>
                                                                            </div>
                                                                            <p className="text-slate-400">{wr.reason}</p>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <div className="text-xs text-slate-400 bg-[#181924] rounded-xl p-4">
                                                                    No word replacements needed.
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <h4 className="text-xs font-semibold text-slate-300 mb-3">
                                                                ATS Formatting Tips
                                                            </h4>
                                                            <ul className="space-y-2 text-xs text-slate-300">
                                                                {matchResult.formattingTips?.map((tip, idx) => (
                                                                    <li
                                                                        key={idx}
                                                                        className="flex items-start gap-2.5 bg-[#181924] border border-white/[0.05] rounded-xl p-3"
                                                                    >
                                                                        <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                                                        <span>{tip}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                )}

                                            </motion.div>
                                        </AnimatePresence>
                                            </div>

                                            {/* Resume in PDF Format */}
                                            <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-4 flex flex-col lg:h-[calc(100vh-116px)]">
                                                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-white/[0.06] shrink-0">
                                                    <h3 className="text-sm font-semibold text-white">Candidate Resume (PDF View)</h3>
                                                    <span className="text-[11px] text-indigo-300 bg-indigo-500/15 border border-indigo-500/25 px-2.5 py-0.5 rounded-full truncate max-w-[200px]">
                                                        {resumeFile?.name || 'Formatted Document'}
                                                    </span>
                                                </div>
                                                {resumePdfUrl ? (
                                                    <iframe
                                                        src={`${resumePdfUrl}#view=FitH`}
                                                        title="Candidate Resume PDF"
                                                        className="w-full flex-1 min-h-[420px] rounded-xl border border-white/10 bg-white"
                                                    />
                                                ) : (
                                                    <div className="flex-1 min-h-[420px] overflow-y-auto rounded-xl bg-slate-100 text-slate-900 p-6 md:p-8 shadow-inner font-sans">
                                                        <div className="max-w-xl mx-auto whitespace-pre-wrap text-[12px] leading-relaxed">
                                                            {resumeInputText}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Bottom Row: Job Description */}
                                        <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-5 flex flex-col">
                                            <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/[0.06]">
                                                <h3 className="text-sm font-semibold text-white">Job Description</h3>
                                                <span className="text-[11px] text-slate-400">Target Role</span>
                                            </div>
                                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4 max-h-[300px] overflow-y-auto text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                                                {jobDesc}
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </motion.div>
                            );
                        })()}
                    </motion.main>
                ) : activeSection === 'gd' ? (
                    <motion.main
                        key="gd"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="p-6 md:p-8 max-w-[1400px] w-full mx-auto space-y-6"
                    >
                        {/* Header */}
                        <section className="rounded-2xl bg-gradient-to-r from-[#17162b] via-[#1b1834] to-[#12131c] border border-white/[0.08] p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/90 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
                                    <GroupDiscussionIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-white mb-1">Group Discussion Simulator</h1>
                                    <p className="text-sm text-slate-400">
                                        Practice real-time multi-participant Group Discussions with AI peers and get evaluated on communication, leadership, and critical thinking.
                                    </p>
                                </div>
                            </div>
                            {gdStage !== 'setup' && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setGdStage('setup');
                                        setGdMessages([]);
                                        setGdEvaluation(null);
                                        setGdError('');
                                    }}
                                    className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0 self-start md:self-center"
                                >
                                    New Topic
                                </button>
                            )}
                        </section>

                        {gdError && (
                            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{gdError}</span>
                            </div>
                        )}

                        {gdStage === 'setup' && (
                            <form onSubmit={handleStartGd} className="space-y-6">
                                <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 space-y-4">
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label className="text-sm font-semibold text-white">Discussion Topic</label>
                                            <button
                                                type="button"
                                                disabled={gdTopicLoading}
                                                onClick={handleGenerateGdTopic}
                                                className="bg-indigo-500/15 hover:bg-indigo-500/25 disabled:opacity-50 text-indigo-300 border border-indigo-500/30 text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors"
                                            >
                                                {gdTopicLoading ? (
                                                    <>
                                                        <div className="w-3.5 h-3.5 border-2 border-indigo-300/30 border-t-indigo-300 rounded-full animate-spin" />
                                                        <span>Generating...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Sparkles className="w-3.5 h-3.5" />
                                                        <span>Ask AI</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            value={gdTopic}
                                            onChange={(e) => setGdTopic(e.target.value)}
                                            placeholder="Enter any Group Discussion topic or click Ask AI..."
                                            className="w-full bg-[#181924] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <div className="text-xs text-slate-400 mb-2">Popular GD Topics</div>
                                        <div className="flex flex-wrap gap-2">
                                            {GD_TOPICS.map((t) => (
                                                <button
                                                    key={t}
                                                    type="button"
                                                    onClick={() => setGdTopic(t)}
                                                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                                                        gdTopic === t
                                                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                                                            : 'bg-white/[0.04] text-slate-300 border-white/[0.07] hover:border-white/20'
                                                    }`}
                                                >
                                                    {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {GD_PARTICIPANTS.map((p) => (
                                        <div key={p.name} className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-4 flex items-center gap-3.5">
                                            <div className={`w-10 h-10 rounded-full ${p.avatar} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                                                {p.name[0]}
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-white">{p.name}</div>
                                                <div className="text-xs text-slate-400">{p.role} Perspective</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={gdLoading || !gdTopic.trim()}
                                        className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 disabled:opacity-60 text-white font-medium text-sm px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
                                    >
                                        {gdLoading ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                <span>Starting Discussion...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Play className="w-4 h-4" />
                                                <span>Start Group Discussion</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}

                        {gdStage === 'live' && (
                            <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6 flex flex-col justify-between min-h-[520px] space-y-6">
                                {/* Top Bar: Topic + Voice Controls */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                                    <div>
                                        <div className="text-[11px] uppercase tracking-wider text-indigo-400 font-semibold">Live Voice Discussion</div>
                                        <h2 className="text-sm font-semibold text-white">{gdTopic}</h2>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const next = !gdPaused;
                                                setGdPaused(next);
                                                gdPausedRef.current = next;
                                                if (next) {
                                                    stopGdVoice();
                                                } else {
                                                    scheduleNextAiPoint();
                                                }
                                            }}
                                            className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl transition-colors"
                                        >
                                            {gdPaused ? 'Resume GD' : 'Pause GD'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!gdMuted) stopGdVoice();
                                                setGdMuted((v) => !v);
                                            }}
                                            className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                                        >
                                            {gdMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-indigo-400" />}
                                            <span>{gdMuted ? 'Unmute AI' : 'Mute AI'}</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setGdShowTranscript((v) => !v)}
                                            className="bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-xs font-medium px-3 py-2 rounded-xl transition-colors"
                                        >
                                            {gdShowTranscript ? 'Hide Captions' : 'Show Transcript'}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={gdEvaluating || gdMessages.length === 0}
                                            onClick={handleEndGd}
                                            className="bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 text-emerald-300 border border-emerald-500/30 text-xs font-medium px-4 py-2 rounded-xl transition-colors flex items-center gap-2"
                                        >
                                            {gdEvaluating ? (
                                                <>
                                                    <div className="w-3.5 h-3.5 border-2 border-emerald-300/30 border-t-emerald-300 rounded-full animate-spin" />
                                                    <span>Evaluating...</span>
                                                </>
                                            ) : (
                                                <span>End & Evaluate GD</span>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* 4 Participant Stage Cards */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        ...GD_PARTICIPANTS,
                                        {
                                            name: user?.name?.split(' ')[0] || 'You',
                                            role: 'Candidate',
                                            avatar: 'bg-indigo-500',
                                            isCandidate: true,
                                        },
                                    ].map((p) => {
                                        const isSpeaking = p.isCandidate ? isListening : gdSpeakingSpeaker === p.name;
                                        return (
                                            <div
                                                key={p.name}
                                                className={`rounded-2xl p-5 border flex flex-col items-center text-center transition-all ${
                                                    isSpeaking
                                                        ? 'bg-indigo-500/15 border-indigo-400 shadow-lg shadow-indigo-500/20'
                                                        : 'bg-[#181924] border-white/[0.06]'
                                                }`}
                                            >
                                                <div className="relative mb-3">
                                                    {isSpeaking && (
                                                        <span className="absolute -inset-1.5 rounded-full border-2 border-indigo-400 animate-ping opacity-40" />
                                                    )}
                                                    <div className={`w-14 h-14 rounded-full ${p.avatar} flex items-center justify-center text-white font-bold text-lg relative`}>
                                                        {p.name[0]}
                                                    </div>
                                                </div>
                                                <div className="text-sm font-semibold text-white">{p.name}</div>
                                                <div className="text-xs text-slate-400 mb-2">{p.role}</div>
                                                <span
                                                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                                        isSpeaking
                                                            ? 'bg-indigo-500/25 text-indigo-300'
                                                            : 'bg-white/[0.05] text-slate-500'
                                                    }`}
                                                >
                                                    {p.isCandidate ? (isListening ? 'Listening...' : 'Ready') : isSpeaking ? 'Speaking...' : 'Listening'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Active Voice Subtitle / Optional Transcript */}
                                <div className="bg-[#181924] border border-white/[0.06] rounded-2xl p-4">
                                    {gdShowTranscript ? (
                                        <div className="max-h-44 overflow-y-auto space-y-2.5 pr-1">
                                            {gdMessages.map((msg, idx) => (
                                                <div key={idx} className="text-xs leading-relaxed">
                                                    <span className="font-semibold text-indigo-300">{msg.speaker}: </span>
                                                    <span className="text-slate-300">{msg.content}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-2">
                                            {isListening ? (
                                                <>
                                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                                                        You (Speaking...)
                                                    </span>
                                                    <p className="text-sm text-slate-200 mt-1 max-w-2xl mx-auto leading-relaxed">
                                                        {transcript ? `"${transcript}"` : 'Listening... speak your point, then tap mic to send'}
                                                    </p>
                                                </>
                                            ) : gdLoading ? (
                                                <p className="text-xs text-slate-400 italic">AI participants are thinking of their response...</p>
                                            ) : gdMessages.length > 0 ? (
                                                <>
                                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                                                        {gdSpeakingSpeaker || gdMessages[gdMessages.length - 1].speaker}
                                                    </span>
                                                    <p className="text-sm text-slate-200 mt-1 max-w-2xl mx-auto leading-relaxed">
                                                        "{(gdMessages.find((m) => m.speaker === gdSpeakingSpeaker) || gdMessages[gdMessages.length - 1]).content}"
                                                    </p>
                                                </>
                                            ) : null}
                                        </div>
                                    )}
                                </div>

                                {/* Center Voice Microphone Control */}
                                <div className="flex flex-col items-center gap-3 pt-2">
                                    <button
                                        type="button"
                                        disabled={gdLoading}
                                        onClick={() => {
                                            if (isListening) {
                                                stopListening();
                                            } else {
                                                stopGdVoice();
                                                setTranscript('');
                                                gdTranscriptRef.current = '';
                                                gdListeningRef.current = true;
                                                listen({ continuous: true });
                                            }
                                        }}
                                        className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-xl transition-all ${
                                            isListening
                                                ? 'bg-rose-500 animate-pulse shadow-rose-500/40 scale-105'
                                                : 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:scale-105 shadow-indigo-500/30'
                                        } disabled:opacity-50`}
                                        title={isListening ? 'Tap to finish speaking and send' : 'Tap to speak your point'}
                                    >
                                        {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                                    </button>
                                    <span className="text-xs text-slate-400">
                                        {isListening
                                            ? 'Listening... tap mic when done speaking'
                                            : gdSpeakingSpeaker
                                            ? `${gdSpeakingSpeaker} is speaking — tap mic anytime to interrupt and share your point`
                                            : gdPaused
                                            ? 'Discussion paused — tap Resume GD or tap mic to speak'
                                            : 'Tap the microphone anytime to jump into the discussion'}
                                    </span>
                                </div>
                            </div>
                        )}

                        {gdStage === 'report' && gdEvaluation && (
                            <div className="space-y-5">
                                <div className="bg-[#12131c] border border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <div className="text-xs text-slate-400 mb-1">GD Performance Score</div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-4xl font-bold text-indigo-400">{gdEvaluation.overallScore}%</span>
                                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                                {gdEvaluation.verdict}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">{gdEvaluation.summary}</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {[
                                        { label: 'Communication', val: gdEvaluation.scores?.communication || 0 },
                                        { label: 'Leadership', val: gdEvaluation.scores?.leadership || 0 },
                                        { label: 'Critical Thinking', val: gdEvaluation.scores?.criticalThinking || 0 },
                                        { label: 'Teamwork', val: gdEvaluation.scores?.teamwork || 0 },
                                    ].map((m) => (
                                        <div key={m.label} className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-4">
                                            <div className="flex justify-between text-xs mb-2">
                                                <span className="text-slate-300 font-medium">{m.label}</span>
                                                <span className="text-indigo-400 font-bold">{m.val}%</span>
                                            </div>
                                            <div className="h-2 rounded-full bg-[#1d1e2c] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                                    style={{ width: `${m.val}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-5">
                                        <h3 className="text-sm font-semibold text-emerald-400 mb-3">Strengths</h3>
                                        <ul className="space-y-2 text-xs text-slate-300">
                                            {gdEvaluation.strengths?.map((s, i) => (
                                                <li key={i} className="bg-[#181924] border border-white/[0.05] rounded-xl p-3">
                                                    {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-5">
                                        <h3 className="text-sm font-semibold text-amber-400 mb-3">Areas to Improve</h3>
                                        <ul className="space-y-2 text-xs text-slate-300">
                                            {gdEvaluation.improvements?.map((s, i) => (
                                                <li key={i} className="bg-[#181924] border border-white/[0.05] rounded-xl p-3">
                                                    {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.main>
                ) : (
                <motion.main
                    key="overview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="p-6 md:p-8 max-w-[1400px] w-full mx-auto space-y-8"
                >
                    {/* Welcome Banner */}
                    <motion.section
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl bg-gradient-to-r from-[#17162b] via-[#1c1836] to-[#131420] border border-white/[0.08] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                        <div>
                            <h1 className="text-2xl md:text-[28px] font-bold text-white mb-2 flex items-center gap-2">
                                Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! <span>👋</span>
                            </h1>
                            <p className="text-slate-400 text-sm md:text-[15px] max-w-xl leading-relaxed">
                                {metrics.total > 0
                                    ? `You've completed ${metrics.completedCount} interview${metrics.completedCount === 1 ? '' : 's'}. Your consistency is paying off—keep pushing towards your goals!`
                                    : 'Ready to practice? Launch your first AI-powered mock interview and track your progress here.'}
                            </p>
                        </div>

                        <button
                            onClick={() => navigate('/setup')}
                            className="bg-[#7b6ef6] hover:bg-[#6d5ff0] text-white font-medium text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all self-start md:self-center shrink-0"
                        >
                            <Zap className="w-4 h-4" />
                            <span>Quick Start Interview</span>
                        </button>
                    </motion.section>

                    {/* 4 KPI Stat Cards */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {[
                            {
                                icon: Play,
                                iconColor: 'text-indigo-400',
                                value: metrics.total,
                                label: 'Total Interviews',
                                sub: `+${metrics.thisWeekCount} this week`,
                            },
                            {
                                icon: Target,
                                iconColor: 'text-sky-400',
                                value: `${metrics.avgScore}%`,
                                label: 'Average Score',
                                sub: `${metrics.completedCount} completed`,
                            },
                            {
                                icon: Clock,
                                iconColor: 'text-purple-400',
                                value: `${metrics.practiceHours}h`,
                                label: 'Practice Hours',
                                sub: 'This month',
                            },
                            {
                                icon: TrendingUp,
                                iconColor: 'text-emerald-400',
                                value: `${metrics.growth >= 0 ? '+' : ''}${metrics.growth}%`,
                                label: 'Skill Growth',
                                sub: 'Overall improvement',
                            },
                        ].map((card, idx) => {
                            const Icon = card.icon;
                            return (
                                <motion.div
                                    key={card.label}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-[#12131c] border border-white/[0.07] hover:border-white/15 rounded-2xl p-5 transition-all relative"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <Icon className={`w-5 h-5 ${card.iconColor}`} />
                                        <ArrowUpRight className="w-4 h-4 text-emerald-400/80" />
                                    </div>
                                    <div className="text-2xl font-bold text-white mb-1">{card.value}</div>
                                    <div className="text-xs text-slate-400 mb-2">{card.label}</div>
                                    <div className="text-xs font-medium text-emerald-400">{card.sub}</div>
                                </motion.div>
                            );
                        })}
                    </section>

                    {/* Choose Interview Type */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-white">Choose Interview Type</h2>
                            <button
                                onClick={() => { setActiveSection('techstack'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                            >
                                Try Tech Stack Eval <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {INTERVIEW_TYPES.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.id}
                                        className="bg-[#12131c] border border-white/[0.07] hover:border-white/15 rounded-2xl p-6 flex flex-col justify-between transition-all"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between mb-5">
                                                <div className={`w-11 h-11 rounded-xl ${item.iconBg} flex items-center justify-center text-white shadow-lg`}>
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                                                    {item.duration}
                                                </span>
                                            </div>

                                            <h3 className="text-base font-semibold text-white mb-1.5">{item.title}</h3>
                                            <p className="text-xs text-slate-400 mb-4 leading-relaxed">{item.description}</p>

                                            <div className="flex flex-wrap gap-1.5 mb-6">
                                                {item.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="text-[11px] px-2.5 py-1 rounded-md bg-white/[0.05] text-slate-300 border border-white/[0.05]"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => navigate('/setup', { state: { interviewType: item.setupType } })}
                                            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white text-sm font-medium py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-500/15"
                                        >
                                            <Play className="w-3.5 h-3.5" />
                                            <span>Start Interview</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Recent Activity & Skill Progress */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Recent Activity */}
                        <div id="recent-activity" className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-base font-semibold text-white">Recent Activity</h2>
                                {interviews.length > 4 && (
                                    <button
                                        onClick={() => setShowAllActivity((prev) => !prev)}
                                        className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                                    >
                                        {showAllActivity ? 'Show Less' : 'View All'}
                                    </button>
                                )}
                            </div>

                            <div className="space-y-3">
                                {filteredInterviews.length > 0 ? (
                                    filteredInterviews.map((interview) => {
                                        const style = getInterviewStyle(interview.type);
                                        const Icon = style.icon;
                                        const hasReport = Boolean(interview.report);
                                        return (
                                            <div
                                                key={interview._id}
                                                onClick={() => handleViewReport(interview._id)}
                                                className="bg-[#181924] hover:bg-[#1e202e] border border-white/[0.05] rounded-xl p-4 flex items-center justify-between gap-4 cursor-pointer transition-all"
                                            >
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    <div className={`w-10 h-10 rounded-xl ${style.bg} flex items-center justify-center text-white shrink-0`}>
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-sm font-medium text-white truncate">{interview.role}</h4>
                                                        <p className="text-xs text-slate-400">{formatRelativeTime(interview.createdAt)}</p>
                                                    </div>
                                                </div>

                                                {hasReport ? (
                                                    <div className="text-right shrink-0">
                                                        <div className="text-sm font-semibold text-indigo-400">
                                                            {interview.report.overallScore}%
                                                        </div>
                                                        <div className="text-[11px] font-medium text-emerald-400">Completed</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 shrink-0">
                                                        In Progress
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="text-center py-10 text-slate-500 text-sm">
                                        {searchQuery
                                            ? 'No interviews match your search.'
                                            : 'No interviews yet. Start your first mock interview!'}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Skill Progress */}
                        <div id="skill-progress" className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-base font-semibold text-white">Skill Progress</h2>
                                <button
                                    onClick={() => navigate('/setup')}
                                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                                >
                                    Details
                                </button>
                            </div>

                            <div className="space-y-5">
                                {metrics.skills.map((skill) => (
                                    <div key={skill.name}>
                                        <div className="flex items-center justify-between text-xs mb-2">
                                            <span className="font-medium text-slate-200">{skill.name}</span>
                                            <span className="text-slate-400 flex items-center gap-1.5">
                                                {skill.value}%
                                                {skill.trending && <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />}
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-[#1d1e2c] overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 transition-all duration-700"
                                                style={{ width: `${skill.value}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* AI Recommendations */}
                    <section className="bg-[#12131c] border border-white/[0.07] rounded-2xl p-6">
                        <div className="flex items-center gap-3.5 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/90 flex items-center justify-center text-white shrink-0">
                                <Brain className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-semibold text-white">AI Recommendations</h2>
                                <p className="text-xs text-slate-400">Based on your performance patterns</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-2">
                                    <Star className="w-4 h-4" />
                                    <span>Strength</span>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed">{metrics.latestStrength}</p>
                            </div>

                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-2">
                                    <Target className="w-4 h-4" />
                                    <span>Focus Area</span>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed">{metrics.topWeakness}</p>
                            </div>

                            <div className="bg-[#181924] border border-white/[0.05] rounded-xl p-4">
                                <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold mb-2">
                                    <Calendar className="w-4 h-4" />
                                    <span>Next Step</span>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    {metrics.nextStep}
                                </p>
                            </div>
                        </div>
                    </section>
                </motion.main>
                )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Dashboard;
