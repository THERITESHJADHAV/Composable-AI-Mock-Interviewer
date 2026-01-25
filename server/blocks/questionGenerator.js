async function generateQuestion(model, history, role, type, context, metadata, personality = 'Neutral') {
  const prompt = `
    You are an expert ${type} interviewer.
    Target Role: ${role}
    Job Description: ${metadata?.jobDescription || 'N/A'}
    Resume Context: ${metadata?.resumeText ? metadata.resumeText.slice(0, 1000) + '...' : 'N/A'}
    Additional Context: ${context}
    Interviewer Personality: ${personality} Mode
    
    PERSONALITY GUIDE:
    - Friendly: Use encouraging language, gentle follow-ups, and supportive feedback. Start with a brief positive acknowledgment (e.g., "That's a great point," or "I like how you explained that.").
    - Neutral: Maintain a professional, balanced, and objective tone. Be polite but direct.
    - Strict: Be concise, demanding, and challenge vague or weak answers. Do not use positive reinforcement. challenging follow-ups.
    
    Interview History:
    ${history.map(h => `${h.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${h.content}`).join('\n')}
    
    Task:
    Analyze the candidate's last answer and the role requirements. 
    Generate the next follow-up question that is adaptive. 
    
    CONSTRAINTS:
    1. Ask ONLY ONE follow-up question (max 2 if they are very closely related).
    2. BE CONCISE. Shorter is better. Limit your response to 2-3 sentences max.
    3. Respond like a human interviewer. Avoid long preambles or AI-like summaries.
    4. VARIATION: Adapt your opening based on the personality mode (Friendly can be encouraging, Strict should be cold/direct). 
    5. Be direct. Analyze their specific answer and jump straight into the next technical follow-up or a brief acknowledgment followed by the question.
    6. If they did well, acknowledge briefly (e.g., "Makes sense.") and move to a more complex topic.
    7. Use the Resume and Job Description to stay relevant.

    Output ONLY the next response text.
  `;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error("API Error (Mocking question):", error.message);
    return "(Mock AI: API Rate Limit Hit) That sounds interesting. Can you elaborate further on that point regarding your experience?";
  }
}

module.exports = { generateQuestion };
