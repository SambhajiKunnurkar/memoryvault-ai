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

export const searchMemoriesWithAI = async (query, memories) => {
  try {
    const simplifiedMemories = memories.map((m) => ({
      id: m._id.toString(),
      title: m.title,
      category: m.category,
      tags: m.tags,
      content: m.content?.slice(0, 300) || "",
      type: m.type,
    }));

    const prompt = `
You are a smart search assistant for a personal knowledge vault.
Given the user's search query and their list of saved memories, return ONLY a valid JSON array of the matching memory "id" strings, ordered from most relevant to least relevant.
If nothing matches, return [].
Do not include markdown or backticks.

User Query: "${query}"

Memories:
${JSON.stringify(simplifiedMemories)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const text = response.text.trim().replace(/```json|```/g, "").trim();
    const matchedIds = JSON.parse(text);

    return Array.isArray(matchedIds) ? matchedIds : [];
  } catch (error) {
    console.error("Gemini Search Error:", error.message);
    return [];
  }
};


export const summarizeMemoryWithAI = async (title, content) => {
  try {
    const prompt = `
Analyze the following memory and return ONLY a valid JSON object (no markdown, no backticks) with:
- "summary": A concise 2-3 sentence summary.
- "keyPoints": An array of 3 to 5 short key takeaways.
- "actionItems": An array of 1 to 3 actionable next steps (or an empty array if none apply).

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
      summary: parsed.summary || "",
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
    };
  } catch (error) {
    console.error("Gemini Summary Error:", error.message);
    return { summary: "", keyPoints: [], actionItems: [] };
  }
};