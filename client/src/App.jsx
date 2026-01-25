import React, { useState } from 'react'
import SetupForm from './components/SetupForm'
import InterviewRoom from './components/InterviewRoom'
import Report from './components/Report'

function App() {
    const [stage, setStage] = useState('setup') // setup, interview, report
    const [interviewData, setInterviewData] = useState(null)
    const [results, setResults] = useState(null)

    const handleStartInterview = (data) => {
        setInterviewData(data)
        setStage('interview')
    }

    const handleFinishInterview = (data) => {
        setResults(data)
        setStage('report')
    }

    return (
        <div className="min-h-screen text-text">
            {stage === 'setup' && (
                <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
                    <SetupForm onStart={handleStartInterview} />
                </div>
            )}
            {stage === 'interview' && (
                <InterviewRoom
                    data={interviewData}
                    onFinish={handleFinishInterview}
                    onRestart={() => setStage('setup')}
                />
            )}
            {stage === 'report' && (
                <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
                    <Report
                        results={results}
                        onRestart={() => setStage('setup')}
                    />
                </div>
            )}
        </div>
    )
}

export default App
