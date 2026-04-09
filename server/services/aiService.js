const axios = require('axios');

exports.generateOptimizationInsight = async (optimizationResult) => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return "AI insight unavailable. Please provide a valid GEMINI_API_KEY in the backend environment layout.";
  }

  try {
    const prompt = `
      You are an expert logistics AI.
      I have the following shipment optimization plan:
      ${JSON.stringify(optimizationResult)}
      
      Explain in simple logistics terms:
      - Why were these warehouses selected?
      - Why is this allocation efficient?
      - How does distance affect the decision?
      
      Limit your response exactly to 3–4 sentences.
    `;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    
    const response = await axios.post(
      url,
      {
        contents: [
          { parts: [{ text: prompt }] }
        ],
        generationConfig: {
          temperature: 0.7,
        }
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const insight = response.data.candidates[0].content.parts[0].text;
    return insight;
    
  } catch (error) {
    console.error('Error fetching Gemini AI Insight:', error.response?.status, error.response?.data?.error?.message || error.message);
    if (error.response?.status === 429) {
      return "AI insight temporarily rate-limited. Please try again in a minute.";
    }
    return "AI insight unavailable at this moment due to service error.";
  }
};
