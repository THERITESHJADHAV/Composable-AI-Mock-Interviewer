const { GoogleGenerativeAI } = require('@google/generative-ai');

function getGdModel() {
    const apiKey = process.env.GEMINI_GD_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_GD_API_KEY is not configured on the server.');
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
}

async function generateWithFallback(prompt) {
    return await getGdModel().generateContent(prompt);
}

/**
 * Runs a Group Discussion turn ('start', 'turn', or 'end') with 3 AI participants
 * (Aarav, Maya, Kabir) and evaluates the candidate at the end.
 */
async function runGroupDiscussion({ topic, userName = 'Candidate', userMessage = '', history = [], action = 'turn' }) {

    if (action === 'start') {
        const prompt = `
You are simulating a professional Campus/Corporate Group Discussion (GD) on the topic: "${topic}".
There are 3 AI participants:
- Aarav: Analytical, data-driven, structured thinker.
- Maya: Pragmatic, highlights risks, edge cases, and real-world constraints.
- Kabir: Visionary, people-centric, focuses on long-term impact.
The human candidate is "${userName}".

Start the Group Discussion:
1. Have Aarav open with a concise, sharp 2-sentence point.
2. Have Maya respond briefly (2 sentences) adding a practical angle and inviting others to share.

Return ONLY valid JSON:
{
  "messages": [
    { "speaker": "Aarav", "role": "Analytical", "content": "..." },
    { "speaker": "Maya", "role": "Pragmatic", "content": "..." }
  ]
}
`;
        const result = await generateWithFallback(prompt);
        const text = result.response.text().replace(/```json|```/g, '').trim();
        return JSON.parse(text);
    }

    if (action === 'turn') {
        const transcript = [...history, { speaker: userName, content: userMessage }]
            .map((m) => `${m.speaker}: ${m.content}`)
            .join('\n');

        const prompt = `
You are simulating a realistic Group Discussion on: "${topic}".
Participants:
- Aarav (Analytical, data-driven)
- Maya (Pragmatic, risk-focused)
- Kabir (Visionary, people-centric)
- ${userName} (Human candidate)

Transcript so far:
${transcript}

${userName} just spoke. Have 2 of the AI participants (choose naturally from Aarav, Maya, Kabir) respond directly to ${userName}'s point—either building on it, asking a quick counter-question, or offering a contrasting perspective. Keep each response concise (2 sentences max) and conversational like a real GD.

Return ONLY valid JSON:
{
  "messages": [
    { "speaker": "Aarav" | "Maya" | "Kabir", "role": "Analytical" | "Pragmatic" | "Visionary", "content": "..." },
    { "speaker": "Aarav" | "Maya" | "Kabir", "role": "Analytical" | "Pragmatic" | "Visionary", "content": "..." }
  ]
}
`;
        const result = await generateWithFallback(prompt);
        const text = result.response.text().replace(/```json|```/g, '').trim();
        return JSON.parse(text);
    }

    if (action === 'end') {
        const transcript = history.map((m) => `${m.speaker}: ${m.content}`).join('\n');
        const prompt = `
Evaluate the human candidate "${userName}" in this Group Discussion on "${topic}".

Full Transcript:
${transcript}

Assess ${userName}'s contributions on Communication, Leadership/Initiative, Critical Thinking, and Teamwork/Listening.
Return ONLY valid JSON:
{
  "evaluation": {
    "overallScore": (integer 0-100),
    "verdict": "Strong Contributor" | "Selected" | "Good Potential" | "Needs More Initiative",
    "summary": "2-3 sentence evaluation of ${userName}'s GD performance",
    "scores": {
      "communication": (integer 0-100),
      "leadership": (integer 0-100),
      "criticalThinking": (integer 0-100),
      "teamwork": (integer 0-100)
    },
    "strengths": ["specific strength observed"],
    "improvements": ["specific actionable improvement"]
  }
}
`;
        const result = await generateWithFallback(prompt);
        const text = result.response.text().replace(/```json|```/g, '').trim();
        return JSON.parse(text);
    }

    throw new Error('Invalid GD action');
}

module.exports = { runGroupDiscussion };
