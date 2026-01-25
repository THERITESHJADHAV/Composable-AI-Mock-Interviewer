const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Database Connection
const mongoose = require('mongoose');
const Interview = require('./models/Interview');
const User = require('./models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_change_this_later';

mongoose.connect('mongodb://127.0.0.1:27017/ai-interviewer').then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

app.use(cors());
app.use(express.json());

// Auth Routes
// Auth Middleware
const authenticateToken = require('./middleware/auth');

// Auth Routes (Unchanged)
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: 'User already exists' });

        const user = new User({ name, email, password });
        await user.save();

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({ error: error.message || 'Signup failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Composable Blocks
const { generateQuestion } = require('./blocks/questionGenerator');
const { evaluateAnswer } = require('./blocks/evaluator');
const { generateFinalReport } = require('./blocks/reportGenerator');

const multer = require('multer');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

const upload = multer({ storage: multer.memoryStorage() });

// --- DASHBOARD ROUTES ---

// Get Aggregated Stats
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const interviews = await Interview.find({ userId });

        const totalInterviews = interviews.length;
        const completedInterviews = interviews.filter(i => i.report).length;

        // Calculate Average Score (if scores existed, passing pseudo-score based on turns length/completion)
        // Extract generic weaknesses from reports
        let allWeaknesses = [];
        interviews.forEach(i => {
            if (i.report && i.report.areasForImprovement) {
                allWeaknesses = [...allWeaknesses, ...i.report.areasForImprovement];
            }
        });

        // Frequency map of weaknesses to find top ones
        const weaknessCounts = {};
        allWeaknesses.forEach(w => {
            weaknessCounts[w] = (weaknessCounts[w] || 0) + 1;
        });

        const topWeaknesses = Object.entries(weaknessCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([text, count]) => ({ text, count }));

        res.json({
            totalInterviews,
            completedInterviews,
            topWeaknesses,
            recentActivity: interviews.slice().reverse().slice(0, 5)
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// Get List of Interviews
app.get('/api/dashboard/interviews', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const interviews = await Interview.find({ userId }).sort({ createdAt: -1 });
        res.json(interviews);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch interviews' });
    }
});

// Get Interview Details
app.get('/api/dashboard/interviews/:id', authenticateToken, async (req, res) => {
    try {
        const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!interview) return res.status(404).json({ error: 'Interview not found' });
        res.json(interview);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch interview details' });
    }
});


// --- INTERVIEW ROUTES ---

app.post('/api/interview/start', authenticateToken, upload.single('resume'), async (req, res) => {
    try {
        const { role, type, context, jobDescription } = req.body;
        const userId = req.user.userId;
        let resumeText = '';

        if (req.file) {
            try {
                if (req.file.mimetype === 'application/pdf') {
                    const data = await pdf(req.file.buffer);
                    resumeText = data.text;
                } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                    const result = await mammoth.extractRawText({ buffer: req.file.buffer });
                    resumeText = result.value;
                } else {
                    resumeText = req.file.buffer.toString('utf8');
                }
            } catch (parseError) {
                console.error("Error parsing resume:", parseError);
                resumeText = "Error parsing attached resume.";
            }
        }

        const combinedContext = `
        Target Role: ${role}
        Job Description: ${jobDescription || 'Not provided'}
        Resume Context: ${resumeText.slice(0, 3000)}... (truncated if too long)
        Additional Context: ${context || ''}
        `;

        const initialPrompt = `You are an expert ${type} interviewer. 
        The candidate is applying for the role of ${role}.
        
        Job Description:
        ${jobDescription || 'N/A'}
        
        Candidate's Resume/Extracted Info:
        ${resumeText || 'N/A'}
        
        Additional User Context:
        ${context || 'N/A'}

        INSTRUCTIONS:
        1. Introduce yourself briefly and professionally. 
        2. BE DIRECT. Do not use generic openers like "That's good to hear". 
        3. Ask ONLY ONE starting question that dives into their background or the role requirements immediately.
        4. Be concise. Keep your intro and question under 50 words total.`;

        const result = await model.generateContent(initialPrompt);
        const text = result.response.text();

        // Create new Interview document
        const newInterview = new Interview({
            userId,
            role,
            type,
            context,
            jobDescription,
            resumeText,
            turns: [{ role: 'interviewer', content: text }]
        });
        await newInterview.save();

        res.json({
            interviewId: newInterview._id,
            question: text,
            history: [{ role: 'interviewer', content: text }],
            metadata: {
                resumeText: resumeText || '',
                jobDescription: jobDescription || ''
            }
        });
    } catch (error) {
        console.error("API Error (Mocking response):", error.message);
        // Fallback Mock Response (ONLY FOR DEMO/DEV when API fails)
        // In a real app we might want to fail hard or handle differently.
        const mockQuestion = `(Mock AI: API Error) Hello! I'm reviewing your application for ${req.body.role}. Could you introduce yourself?`;

        try {
            const newInterview = new Interview({
                userId: req.user.userId,
                role: req.body.role,
                type: req.body.type,
                context: req.body.context,
                jobDescription: req.body.jobDescription,
                resumeText: "Mock Upload",
                turns: [{ role: 'interviewer', content: mockQuestion }]
            });
            await newInterview.save();

            res.json({
                interviewId: newInterview._id,
                question: mockQuestion,
                history: [{ role: 'interviewer', content: mockQuestion }],
                metadata: { resumeText: "Mock Resume", jobDescription: req.body.jobDescription }
            });
        } catch (dbError) {
            console.error("DB Save Failed in Mock Mode:", dbError);
            res.status(500).json({ error: 'Failed to start interview' });
        }
    }
});

app.post('/api/interview/next', authenticateToken, async (req, res) => {
    try {
        const { interviewId, history, answer, role, type, context, metadata } = req.body;
        // Verify user ownership if needed, but simplistic for now

        // Block 1: Evaluation (Internal)
        const evaluation = await evaluateAnswer(model, answer, history[history.length - 1].content, metadata);

        // Block 2: Memory Update (Append answer)
        const updatedHistory = [...history, { role: 'candidate', content: answer }];

        // Check if this was the 6th answer (final turn for 5 follow-ups)
        const candidateAnswers = updatedHistory.filter(m => m.role === 'candidate').length;

        let nextQuestion;
        if (candidateAnswers >= 5) {
            nextQuestion = "Thank you for your responses. I have enough information now to conclude our interview. I'll generate your performance report in a moment.";
        } else {
            // Block 3: Question Generator (Adaptive)
            nextQuestion = await generateQuestion(model, updatedHistory, role, type, context, metadata, req.body.personality);
        }

        // Persist to DB
        if (interviewId) {
            await Interview.findByIdAndUpdate(interviewId, {
                $push: {
                    turns: {
                        $each: [
                            { role: 'candidate', content: answer, evaluation: evaluation },
                            { role: 'interviewer', content: nextQuestion }
                        ]
                    }
                }
            });
        }

        res.json({
            question: nextQuestion,
            evaluation: evaluation,
            history: [...updatedHistory, { role: 'interviewer', content: nextQuestion }]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to process next turn' });
    }
});

app.post('/api/interview/report', authenticateToken, async (req, res) => {
    try {
        const { interviewId, history, role, type } = req.body;
        const report = await generateFinalReport(model, history, role, type);

        if (interviewId) {
            await Interview.findByIdAndUpdate(interviewId, {
                report: report
            });
        }

        res.json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate report' });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

INSTRUCTIONS:
1. Introduce yourself briefly and professionally. 
        2. BE DIRECT.Do not use generic openers like "That's good to hear". 
        3. Ask ONLY ONE starting question that dives into their background or the role requirements immediately.
        4. Be concise.Keep your intro and question under 50 words total.`;

        const result = await model.generateContent(initialPrompt);
        const text = result.response.text();

        // Create new Interview document
        const newInterview = new Interview({
            userId,
            role,
            type,
            context,
            jobDescription,
            resumeText,
            turns: [{ role: 'interviewer', content: text }]
        });
        await newInterview.save();

        res.json({
            interviewId: newInterview._id,
            question: text,
            history: [{ role: 'interviewer', content: text }],
            metadata: {
                resumeText: resumeText || '',
                jobDescription: jobDescription || ''
            }
        });
    } catch (error) {
        console.error("API Error (Mocking response):", error.message);
        // Fallback Mock Response (ONLY FOR DEMO/DEV when API fails)
        // In a real app we might want to fail hard or handle differently.
        const mockQuestion = `(Mock AI: API Error) Hello! I'm reviewing your application for ${req.body.role}. Could you introduce yourself?`;

try {
    const newInterview = new Interview({
        userId: req.user.userId,
        role: req.body.role,
        type: req.body.type,
        context: req.body.context,
        jobDescription: req.body.jobDescription,
        resumeText: "Mock Upload",
        turns: [{ role: 'interviewer', content: mockQuestion }]
    });
    await newInterview.save();

    res.json({
        interviewId: newInterview._id,
        question: mockQuestion,
        history: [{ role: 'interviewer', content: mockQuestion }],
        metadata: { resumeText: "Mock Resume", jobDescription: req.body.jobDescription }
    });
} catch (dbError) {
    console.error("DB Save Failed in Mock Mode:", dbError);
    res.status(500).json({ error: 'Failed to start interview' });
}
    }
});

app.post('/api/interview/next', authenticateToken, async (req, res) => {
    try {
        const { interviewId, history, answer, role, type, context, metadata } = req.body;
        // Verify user ownership if needed, but simplistic for now

        // Block 1: Evaluation (Internal)
        const evaluation = await evaluateAnswer(model, answer, history[history.length - 1].content, metadata);

        // Block 2: Memory Update (Append answer)
        const updatedHistory = [...history, { role: 'candidate', content: answer }];

        // Check if this was the 6th answer (final turn for 5 follow-ups)
        const candidateAnswers = updatedHistory.filter(m => m.role === 'candidate').length;

        let nextQuestion;
        if (candidateAnswers >= 5) {
            nextQuestion = "Thank you for your responses. I have enough information now to conclude our interview. I'll generate your performance report in a moment.";
        } else {
            // Block 3: Question Generator (Adaptive)
            nextQuestion = await generateQuestion(model, updatedHistory, role, type, context, metadata, req.body.personality);
        }

        // Persist to DB
        if (interviewId) {
            await Interview.findByIdAndUpdate(interviewId, {
                $push: {
                    turns: {
                        $each: [
                            { role: 'candidate', content: answer, evaluation: evaluation },
                            { role: 'interviewer', content: nextQuestion }
                        ]
                    }
                }
            });
        }

        res.json({
            question: nextQuestion,
            evaluation: evaluation,
            history: [...updatedHistory, { role: 'interviewer', content: nextQuestion }]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to process next turn' });
    }
});

app.post('/api/interview/report', authenticateToken, async (req, res) => {
    try {
        const { interviewId, history, role, type } = req.body;
        const report = await generateFinalReport(model, history, role, type);

        if (interviewId) {
            await Interview.findByIdAndUpdate(interviewId, {
                report: report
            });
        }

        res.json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate report' });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

