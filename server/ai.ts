import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

interface SoulAnalysisResult {
  soulInsight: string;
  suggestedActions: string[];
  energyBoost: boolean;
}

export async function analyzeSoulAlignment(
  contributions: Array<{ type: string; description: string; symbolicValue: number }>,
  currentScore: number,
  happinessScore: number
): Promise<SoulAnalysisResult> {
  try {
    const prompt = `You are a cosmic soul alignment oracle. Analyze the following spiritual contributions and provide insights.

Current Soul Score: ${currentScore.toFixed(1)} (range 29-69)
Happiness Score: ${happinessScore}/100
Recent Contributions:
${contributions.map(c => `- ${c.type}: ${c.description} (value: ${c.symbolicValue.toFixed(2)})`).join('\n')}

Provide a JSON response with:
1. soulInsight: A brief, uplifting insight about their spiritual journey (2-3 sentences)
2. suggestedActions: Array of 3 specific actions to increase soul alignment
3. energyBoost: Boolean indicating if they need an energy boost (true if happiness < 50)`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 500,
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    return {
      soulInsight: result.soulInsight || "Your cosmic journey continues to unfold beautifully.",
      suggestedActions: result.suggestedActions || ["Continue your spiritual practices", "Connect with nature", "Practice mindfulness"],
      energyBoost: result.energyBoost || false,
    };
  } catch (error) {
    console.error("AI analysis error:", error);
    return {
      soulInsight: "Your spiritual contributions are creating positive cosmic resonance.",
      suggestedActions: ["Maintain consistent practice", "Deepen your meditation", "Share your gifts with others"],
      energyBoost: happinessScore < 50,
    };
  }
}

export async function predictHappiness(
  soulScore: number,
  recentContributions: number,
  balance: number
): Promise<number> {
  // Simple predictive model based on key metrics
  // In a real implementation, this would use a trained ML model
  const soulFactor = ((soulScore - 29) / 40) * 40; // 0-40 based on soul score
  const contributionFactor = Math.min(recentContributions * 5, 30); // Up to 30 points
  const balanceFactor = Math.min(balance / 10, 30); // Up to 30 points
  
  const predicted = Math.min(100, soulFactor + contributionFactor + balanceFactor);
  return Math.round(predicted);
}
