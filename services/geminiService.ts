import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedListingData, Condition, Category } from '../types';

// Helper to convert File to Base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data url prefix (e.g. "data:image/jpeg;base64,")
        const base64Content = base64String.split(',')[1];
        resolve(base64Content);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeFurnitureImage = async (file: File): Promise<GeneratedListingData> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY not found in environment");
    }

    const ai = new GoogleGenAI({ apiKey });
    const base64Data = await fileToGenerativePart(file);

    const prompt = `
      Analyze this image of furniture. 
      I need to create a listing for a university student furniture sharing platform.
      Provide a catchy title, a friendly description (mentioning potential uses for a student), 
      the best category, and an estimated condition based on visual wear and tear.
      Be honest but encouraging about reuse.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            condition: { 
              type: Type.STRING, 
              enum: [Condition.LIKE_NEW, Condition.GOOD, Condition.FAIR, Condition.NEEDS_LOVE] 
            },
            category: {
              type: Type.STRING,
              enum: [
                Category.SEATING,
                Category.TABLES,
                Category.STORAGE,
                Category.BEDDING,
                Category.LIGHTING,
                Category.DECOR,
                Category.MISC
              ]
            }
          },
          required: ["title", "description", "condition", "category"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GeneratedListingData;
    }
    
    throw new Error("No response text generated");

  } catch (error) {
    console.error("Gemini Analysis Failed", error);
    // Fallback if AI fails
    return {
      title: "Unknown Item",
      description: "Could not auto-generate description. Please add details manually.",
      condition: Condition.GOOD,
      category: Category.MISC
    };
  }
};
