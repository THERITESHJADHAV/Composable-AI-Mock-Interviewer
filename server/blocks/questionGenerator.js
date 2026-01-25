async function generateQuestion(model, history, role, type, context, metadata) {
  const prompt = `
    You are an expert ${type} interviewer.
    Target Role: ${role}
    Job Description: ${metadata?.jobDescription || 'N/A'}
    Resume Context: ${metadata?.resumeText ? metadata.resumeText.slice(0, 1000) + '...' : 'N/A'}
    Additional Context: ${context}
    
    Interview History:
    ${history.map(h => `${h.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${h.content}`).join('\n')}
    
    Task:
    Analyze the candidate's last answer and the role requirements. 
    Generate the next follow-up question that is adaptive. 
    If the candidate missed details, ask for them. If they did well, move to a more complex topic within the ${type} scope.
    Use the Resume and Job Description to ask specific, relevant questions.
    Keep the question concise and professional.
    
    Output ONLY the next question text.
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
