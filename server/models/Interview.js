const mongoose = require('mongoose');

const turnSchema = new mongoose.Schema({
    role: { type: String, required: true, enum: ['interviewer', 'candidate'] },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    evaluation: {
        score: Number,
        feedback: String,
        strengths: [String],
        weaknesses: [String]
    }
});

const interviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true },
    type: { type: String, required: true },
    context: { type: String },
    jobDescription: { type: String },
    resumeText: { type: String },
    parsedResume: {
        candidateName: String,
        email: String,
        phone: String,
        summary: String,
        skills: [String],
        experience: [{
            role: String,
            company: String,
            duration: String,
            highlights: [String]
        }],
        projects: [{
            name: String,
            techStack: [String],
            description: String
        }],
        education: [{
            degree: String,
            institution: String,
            year: String
        }],
        certifications: [String]
    },
    turns: [turnSchema],
    report: {
        overallScore: Number,
        summary: String,
        keyStrengths: [String],
        areasForImprovement: [String],
        skillScores: {
            communication: Number,
            technical: Number,
            problemSolving: Number,
            clarity: Number
        },
        verdict: String,
        tips: [String]
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Interview', interviewSchema);
