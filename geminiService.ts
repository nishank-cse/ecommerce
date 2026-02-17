
import { GoogleGenAI } from "@google/genai";
import { ChatMessage, Product } from "./types";

// Correctly initialize the GoogleGenAI client using the environment variable as per SDK rules.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFashionAdvice = async (
  userMessage: string, 
  history: ChatMessage[], 
  availableProducts: Product[]
): Promise<string> => {
  try {
    const productsContext = availableProducts.map(p => 
      `${p.name} ($${p.price}) in category ${p.category}. Description: ${p.description}`
    ).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          role: 'user',
          parts: [{ text: `You are an expert high-end fashion stylist for the VOGUE boutique.
          Use a sophisticated, helpful, and luxury-oriented tone.
          
          Available products in the store:
          ${productsContext}
          
          User asked: "${userMessage}"
          
          Previous chat history:
          ${history.map(h => `${h.role}: ${h.text}`).join('\n')}
          
          Provide a concise recommendation, referring to specific items by name if they match the user's needs. If nothing fits perfectly, suggest how they could style existing pieces or what to look for.` }]
        }
      ],
      config: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      }
    });

    // Directly access the text property as per guidelines.
    return response.text || "I apologize, I'm having trouble finding the perfect style advice for you right now. How else can I help?";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The stylist is currently busy with another client. Please try again in a moment!";
  }
};
