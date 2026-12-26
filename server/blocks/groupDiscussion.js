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
async function runGroupDiscussion({ topic, userName = 'Candidate', userMessage = '', history = [], previousTopics = [], action = 'turn' }) {

  if (action === 'topic') {
    const avoidList = previousTopics.length ? previousTopics.join(' | ') : 'None';
    const prompt = `
Generate ONE unique, realistic, and recent Group Discussion (GD) topic that is commonly asked in real company hiring or campus placement interviews (e.g., tech, AI, business strategy, workplace culture, sustainability, fintech, or current affairs).
Do NOT repeat or closely paraphrase any of these topics: ${avoidList}

Return ONLY valid JSON:
{
  "topic": "Concise, thought-provoking GD topic title (8-16 words)"
}
`;
    const result = await generateWithFallback(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    return JSON.parse(text);
  }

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

    const lastSpeaker = history[history.length - 1]?.speaker;
    const candidates = ['Aarav', 'Maya', 'Kabir'].filter((name) => name !== lastSpeaker);
    const firstSpeaker = candidates[0] || 'Aarav';
    const secondSpeaker = candidates[1] || 'Maya';
    const roleMap = { Aarav: 'Analytical', Maya: 'Pragmatic', Kabir: 'Visionary' };

    const prompt = `
You are simulating a realistic Group Discussion on: "${topic}".
Participants:
- Aarav (Analytical, data-driven)
- Maya (Pragmatic, risk-focused)
- Kabir (Visionary, people-centric)
- ${userName} (Human candidate)

Transcript so far:
${transcript}

${userName} JUST SPOKE: "${userMessage}"

Rules:
1. ${firstSpeaker} MUST respond directly to ${userName} by name and specifically address what ${userName} just said ("${userMessage}").
2. ${secondSpeaker} should then react to ${userName}'s or ${firstSpeaker}'s point (agreeing, building on it, or politely countering).
3. Keep each response concise (1-2 sentences) and conversational like real human speech.

Return ONLY valid JSON:
{
  "messages": [
    { "speaker": "${firstSpeaker}", "role": "${roleMap[firstSpeaker]}", "content": "..." },
    { "speaker": "${secondSpeaker}", "role": "${roleMap[secondSpeaker]}", "content": "..." }
  ]
}
`;
        const result = await generateWithFallback(prompt);
        const text = result.response.text().replace(/```json|```/g, '').trim();
        return JSON.parse(text);
    }

    if (action === 'continue') {
        const lastMsg = history[history.length - 1];
        const lastSpeaker = lastMsg?.speaker || 'the previous speaker';
        const lastContent = lastMsg?.content || '';
        const candidates = ['Aarav', 'Maya', 'Kabir'].filter((name) => name !== lastSpeaker);
        const nextSpeaker = candidates[Math.floor(Math.random() * candidates.length)] || 'Aarav';
        const roleMap = { Aarav: 'Analytical', Maya: 'Pragmatic', Kabir: 'Visionary' };
        const transcript = history
            .slice(-8)
            .map((m) => `${m.speaker}: ${m.content}`)
            .join('\n');

        const prompt = `
You are simulating an ongoing, lively Group Discussion on: "${topic}".
Recent transcript:
${transcript}

The person who just spoke was ${lastSpeaker}: "${lastContent}"

Now have ${nextSpeaker} (${roleMap[nextSpeaker]}) speak next with ONE concise, conversational point (1-2 sentences max).
IMPORTANT: ${nextSpeaker} should directly reference or respond to ${lastSpeaker} (by name when natural) and what ${lastSpeaker} just said (or occasionally pivot to a fresh related angle while still acknowledging ${lastSpeaker}'s point).

Return ONLY valid JSON:
{
  "messages": [
    { "speaker": "${nextSpeaker}", "role": "${roleMap[nextSpeaker]}", "content": "..." }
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
