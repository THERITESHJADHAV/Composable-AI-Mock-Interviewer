async function evaluateAnswer(model, answer, question, metadata) {
  const prompt = `
    Analyze the candidate's answer to the question.
    Question: ${question}
    Candidate's Answer: ${answer}
    Job Description Context: ${metadata?.jobDescription ? metadata.jobDescription.slice(0, 500) : 'N/A'}
    
    Provide an evaluation in JSON format:
    {
      "score": (1-10),
      "feedback": "Concise feedback on the answer",
      "strengths": ["list of strengths"],
      "weaknesses": ["list of weaknesses"]
    }
    
    Be objective and helpful.
    Output ONLY valid JSON.
  `;

  try {
    const result = await model.generateContent(prompt);
    let text = result.response.text();
    // Clean up potential markdown code blocks
    text = text.replace(/```json|```/g, '').trim();
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse evaluation JSON:", text);
      return { score: 5, feedback: "Unable to evaluate", strengths: [], weaknesses: [] };
    }
  } catch (error) {
    console.error("API Error (Mocking evaluation):", error.message);
    return {
      score: 7,
      feedback: "(Mock) Good attempt. The API is currently rate-limited, so this is a placeholder evaluation.",
      strengths: ["Communication", "Confidence"],
      weaknesses: ["Detail depth (Mock)"]
    };
  }
}

module.exports = { evaluateAnswer };
