async function generateFinalReport(model, history, role, type) {
  const prompt = `
    Analyze the full interview transcript.
    Role: ${role}
    Type: ${type}
    
    Transcript:
    ${history.map(h => `${h.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${h.content}`).join('\n')}
    
    Provide a comprehensive final report in JSON format:
    {
      "overallScore": (1-100),
      "summary": "Overall summary of the candidate's performance",
      "keyStrengths": ["list of key strengths"],
      "areasForImprovement": ["list of areas for improvement"],
      "skillScores": {
          "communication": (1-100),
          "technical": (1-100),
          "problemSolving": (1-100),
          "clarity": (1-100)
      },
      "verdict": "Hire/Strong Hire/No Hire/Maybe",
      "tips": ["actionable tips for the candidate"]
    }
    
    Output ONLY valid JSON.
  `;

  try {
    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json|```/g, '').trim();
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse report JSON:", text);
      return { overallScore: 0, summary: "Failed to generate report", verdict: "N/A" };
    }
  } catch (error) {
    console.error("API Error (Mocking report):", error.message);
    return {
      overallScore: 85,
      summary: "(Mock) The candidate showed good potential. Due to API limitations, this is a simulated report.",
      keyStrengths: ["Persistence", "Adaptability"],
      areasForImprovement: ["Handling API limitations"],
      skillScores: {
        communication: 85,
        technical: 75,
        problemSolving: 80,
        clarity: 90
      },
      verdict: "Strong Hire (Mock)",
      tips: ["Prepare for system outages", "Keep confident"]
    };
  }
}

module.exports = { generateFinalReport };
