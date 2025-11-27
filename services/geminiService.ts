import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

export const generateQuizQuestions = async (topic: string, count: number): Promise<Question[]> => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY missing. Returning mock data.");
    return [];
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Modified prompt for MBBS Physiology context
  const prompt = `Generate ${count} high-quality multiple choice questions about "${topic}" suitable for 1st Year MBBS Human Physiology students.
  
  Requirements:
  1. Questions should test concepts (clinical correlation is a plus).
  2. Each question must have 4 options.
  3. Difficulty should range from basic definitions to applied physiology.
  4. Time limit: 20-60 seconds based on complexity.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The clinical or theoretical question text" },
              timeLimitSeconds: { type: Type.INTEGER, description: "Time limit in seconds" },
              correctOptionText: { type: Type.STRING, description: "The correct answer" },
              wrongOptions: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of 3 plausible distractors"
              }
            },
            required: ["text", "timeLimitSeconds", "correctOptionText", "wrongOptions"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text);
    
    // Transform to our internal Question format
    return rawData.map((item: any, index: number) => {
      const correctOptId = `correct_${index}`;
      const options = [
        { id: correctOptId, text: item.correctOptionText },
        ...item.wrongOptions.map((opt: string, i: number) => ({ id: `wrong_${index}_${i}`, text: opt }))
      ];

      // Shuffle options
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }

      return {
        id: `gen_${Date.now()}_${index}`,
        text: item.text,
        imageUrl: '', // AI text generation doesn't provide images easily, defaulting to empty or generic placeholders could be done
        options: options,
        correctOptionId: correctOptId,
        timeLimitSeconds: item.timeLimitSeconds
      };
    });

  } catch (error) {
    console.error("Gemini generation failed", error);
    throw error;
  }
};