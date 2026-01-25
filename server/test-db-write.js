const mongoose = require('mongoose');
const Interview = require('./models/Interview');

const testWrite = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect('mongodb://127.0.0.1:27017/ai-interviewer');
        console.log("Connected.");

        const testDoc = new Interview({
            role: 'TEST_ROLE',
            type: 'TEST_TYPE',
            context: 'TEST_CONTEXT',
            jobDescription: 'TEST_JD',
            resumeText: 'TEST_RESUME',
            turns: []
        });

        console.log("Saving test document...");
        const saved = await testDoc.save();
        console.log("Document saved with ID:", saved._id);

        const count = await Interview.countDocuments();
        console.log("Current DB Count:", count);

        await mongoose.disconnect();
    } catch (error) {
        console.error("Write Test Failed:", error);
    }
};

testWrite();
