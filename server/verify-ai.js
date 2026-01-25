const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGemini() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('Error: GEMINI_API_KEY not found in .env');
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemma-3-27b-it" });

    try {
        console.log('Testing Gemini API connectivity...');
        const result = await model.generateContent('Say "Hello, I am working!" if you can hear me.');
        const response = await result.response;
        const text = response.text();
        console.log('--- Response Start ---');
        console.log(text);
        console.log('--- Response End ---');
        console.log('Success: API is working and returning real responses.');
    } catch (error) {
        console.error('Error occurred while testing Gemini API:');
        console.error(JSON.stringify(error, null, 2));
        if (error.message && (error.message.includes('quota') || error.message.includes('credit') || error.message.includes('429'))) {
            console.error('It seems like there might be an issue with API credits or quota (Error 429: Too Many Requests).');
        }
    }
}

testGemini();
