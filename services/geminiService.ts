
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateFollowUp = async (leadName: string, message: string, platform: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional sales assistant. A lead named "${leadName}" contacted us on ${platform} saying: "${message}". Generate a friendly, personalized, and concise follow-up message to convert them. Keep it under 250 characters.`,
      config: {
        temperature: 0.7,
        topP: 0.95,
      },
    });

    return response.text || "Hello! Thanks for reaching out. How can we help you today?";
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "Thank you for contacting us! We'll get back to you shortly.";
  }
};
