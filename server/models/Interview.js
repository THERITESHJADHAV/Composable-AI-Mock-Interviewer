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
    role: { type: String, required: true },
    type: { type: String, required: true },
    context: { type: String },
    jobDescription: { type: String },
    resumeText: { type: String },
    turns: [turnSchema],
    report: {
        overallScore: Number,
        summary: String,
        keyStrengths: [String],
        areasForImprovement: [String],
        verdict: String,
        tips: [String]
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Interview', interviewSchema);
