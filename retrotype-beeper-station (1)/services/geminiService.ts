import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const polishText = async (text: string, style: 'retro' | 'poetic' | 'concise'): Promise<string> => {
  const client = getClient();
  if (!client) return text; // Fallback to original if no API key

  let prompt = "";
  switch (style) {
    case 'retro':
      prompt = `Rewrite the following text to sound like a cryptic, cool 90s pager message or tech-noir transmission. Keep it short, punchy, and under 30 words. Use uppercase. Text: "${text}"`;
      break;
    case 'poetic':
      prompt = `Rewrite the following text as a short, deep, typewriter poetry snippet. Lowercase aesthetic. Max 25 words. Text: "${text}"`;
      break;
    case 'concise':
      prompt = `Summarize the following text into a clear, professional headline style. Max 15 words. Text: "${text}"`;
      break;
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text ? response.text.trim() : text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return text; // Fallback
  }
};