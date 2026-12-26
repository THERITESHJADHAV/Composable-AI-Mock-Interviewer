const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Compares a candidate's resume against a job description and returns
 * an ATS compatibility score plus concrete ADD/MODIFY/REMOVE/REPLACE suggestions.
 */
async function analyzeJobMatch(resumeText, jobDescription) {
    const apiKey = process.env.GEMINI_RESUME_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('Gemini API key is not configured on the server.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const prompt = `
You are an expert ATS (Applicant Tracking System) analyzer and technical career coach.
Compare the Candidate Resume against the Job Description below and provide specific, actionable edits to maximize the candidate's ATS score without fabricating experience.

Job Description:
${jobDescription}

Candidate Resume:
${resumeText}

Return ONLY valid JSON matching this exact schema:
{
  "atsScore": (integer 0-100 representing current ATS match),
  "projectedScore": (integer 0-100 representing expected ATS score after applying these edits),
  "matchPercentage": (integer 0-100 representing overall role fit percentage),
  "fitVerdict": "Strong Match" | "Good Fit" | "Moderate Fit" | "Needs Work",
  "fitRecommendation": "1 concise sentence telling the candidate whether this role is a good fit and why",
  "matchSummary": "2-3 sentence assessment of alignment and biggest gaps",
  "matchedKeywords": ["keyword already present in resume"],
  "missingKeywords": ["important JD keyword missing from resume"],
  "changes": [
    {
      "action": "ADD" | "MODIFY" | "REMOVE" | "REPLACE",
      "section": "Summary" | "Skills" | "Experience" | "Projects" | "Education",
      "currentText": "Exact phrase/bullet from resume (or 'Not present' for ADD)",
      "suggestedText": "Exact recommended addition/revision (or 'Remove this line' for REMOVE)",
      "reason": "Brief explanation of how this improves ATS match"
    }
  ],
  "wordReplacements": [
    {
      "from": "Weak or non-standard word/phrase in resume",
      "to": "Stronger ATS-aligned action verb or JD terminology",
      "reason": "Why this word change helps"
    }
  ],
  "formattingTips": ["concise ATS formatting recommendation"]
}
`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json|```/g, '').trim();
    return JSON.parse(text);
}

module.exports = { analyzeJobMatch };
