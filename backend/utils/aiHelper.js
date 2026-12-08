import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const analyzeMemoryWithAI = async (title, content) => {
  try {
    const prompt = `
Analyze the following saved memory and return ONLY a valid JSON object (no markdown, no backticks) with:
- "category": Pick the single best match from ["Java", "React", "Finance", "Personal", "Resume", "Interview", "College", "Travel"].
- "tags": An array of 3 to 5 short, relevant tags.

Title: ${title}
Content: ${content || "No additional content"}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const text = response.text.trim().replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(text);

    return {
      category: parsed.category || "Personal",
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    };
  } catch (error) {
    console.error("Gemini AI Error:", error.message);
    return { category: "Personal", tags: [] };
  }
};