import * as fs from "fs";
import { GoogleGenAI } from "@google/genai";

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateSummary(transcript: string, customPrompt: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured");
  }

  try {
    const prompt = `${customPrompt}

Meeting Transcript:
${transcript}

Please provide a well-structured summary based on the instructions above. Format your response in Markdown for better readability.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const summary = response.text;
    if (!summary) {
      throw new Error("No summary generated from Gemini");
    }

    return summary;
  } catch (error: any) {
    throw new Error(`Failed to generate summary: ${error.message}`);
  }
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

export function calculateCompressionRatio(original: string, summary: string): number {
  const originalWords = countWords(original);
  const summaryWords = countWords(summary);
  return Math.round((1 - summaryWords / originalWords) * 100);
}
