const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Extracts structured resume fields from raw resume text using a dedicated Gemini API key.
 */
async function parseResumeFields(resumeText) {
    if (!resumeText || !resumeText.trim()) return null;

    const apiKey = process.env.GEMINI_RESUME_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) return null;

    const resumeGenAI = new GoogleGenerativeAI(apiKey);
    const resumeModel = resumeGenAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const prompt = `
Extract all key details from the following resume text into a clean, structured JSON object.
If a field is not present in the resume, use "" for strings or [] for arrays.

Resume Text:
${resumeText}

Return ONLY valid JSON matching this exact schema:
{
  "candidateName": "Full name of candidate",
  "email": "Email address",
  "phone": "Phone number",
  "summary": "Brief 2-3 sentence professional summary",
  "skills": ["skill1", "skill2"],
  "experience": [
    {
      "role": "Job title",
      "company": "Company name",
      "duration": "Dates / duration",
      "highlights": ["key achievement or responsibility"]
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "techStack": ["tech1", "tech2"],
      "description": "Brief description of what was built"
    }
  ],
  "education": [
    {
      "degree": "Degree / program",
      "institution": "School / university",
      "year": "Graduation year or range"
    }
  ],
  "certifications": ["certification1"]
}
`;

    try {
        const result = await resumeModel.generateContent(prompt);
        let text = result.response.text();
        text = text.replace(/```json|```/g, '').trim();
        return JSON.parse(text);
    } catch (error) {
        console.error('Resume Extraction Error:', error.message);
        return null;
    }
}

module.exports = { parseResumeFields };
