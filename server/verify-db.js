const mongoose = require('mongoose');
const Interview = require('./models/Interview');

const verifyDB = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/ai-interviewer');
        console.log("Connected to MongoDB for Verification.");

        const count = await Interview.countDocuments();
        console.log(`Total Interviews in DB: ${count}`);

        if (count > 0) {
            const latest = await Interview.findOne().sort({ createdAt: -1 });
            console.log("Latest Interview Data:");
            console.log(`- ID: ${latest._id}`);
            console.log(`- Role: ${latest.role}`);
            console.log(`- Job Desc: ${latest.jobDescription ? latest.jobDescription.substring(0, 50) + "..." : "N/A"}`);
            console.log(`- Turns: ${latest.turns.length}`);
        } else {
            console.log("No interviews found yet.");
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error("Verification Error:", error);
    }
};

verifyDB();
