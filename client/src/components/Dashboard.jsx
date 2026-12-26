import React, { useState, useEffect, useMemo } from 'react';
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
    X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import InterviewReport from './InterviewReport';
import { API_URL } from '../config';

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
        { id: 'templates', label: 'Tech Stack Eval', icon: Layers, active: activeSection === 'techstack', onClick: () => { setActiveSection('techstack'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'reports', label: 'Recent Activity', icon: FileText, onClick: () => { setActiveSection('overview'); setTimeout(() => document.getElementById('recent-activity')?.scrollIntoView({ behavior: 'smooth' }), 50); } },
        { id: 'analytics', label: 'Skill Progress', icon: TrendingUp, onClick: () => { setActiveSection('overview'); setTimeout(() => document.getElementById('skill-progress')?.scrollIntoView({ behavior: 'smooth' }), 50); } },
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
                {/* Top Header */}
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
