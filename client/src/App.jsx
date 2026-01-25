import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import SetupForm from './components/SetupForm'
import InterviewRoom from './components/InterviewRoom'
import Report from './components/Report'
import LandingPage from './components/LandingPage'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

function AppContent() {
    const [stage, setStage] = useState('setup') // setup, interview, report
    const [interviewData, setInterviewData] = useState(null)
    const [results, setResults] = useState(null)
    const navigate = useNavigate();

    const handleStartInterview = (data) => {
        setInterviewData(data)
        setStage('interview')
    }

    const handleFinishInterview = (data) => {
        setResults(data)
        setStage('report')
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    return (
        <div className="min-h-screen text-text bg-slate-950">
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Auth type="login" />} />
                <Route path="/signup" element={<Auth type="signup" />} />

                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />

                <Route path="/setup" element={
                    <ProtectedRoute>
                        <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center relative">
                            <button
                                onClick={handleLogout}
                                className="absolute top-4 right-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition-colors border border-slate-700"
                            >
                                Logout
                            </button>
                            {stage === 'setup' && (
                                <SetupForm onStart={handleStartInterview} />
                            )}
                            {stage === 'interview' && (
                                <InterviewRoom
                                    data={interviewData}
                                    onFinish={handleFinishInterview}
                                    onRestart={() => setStage('setup')}
                                />
                            )}
                            {stage === 'report' && (
                                <Report
                                    results={results}
                                    onRestart={() => setStage('setup')}
                                />
                            )}
                        </div>
                    </ProtectedRoute>
                } />

                {/* Redirect any other path to landing */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    )
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    )
}

export default App
