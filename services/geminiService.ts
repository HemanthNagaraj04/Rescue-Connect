import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, Incident } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey });

export const analyzeIncident = async (incident: Incident): Promise<AIAnalysisResult | null> => {
  if (!apiKey) {
    console.error("API Key not found");
    return null;
  }

  try {
    const prompt = `
      Analyze the following emergency incident and provide a strategic response plan.
      
      Incident Title: ${incident.title}
      Description: ${incident.description}
      Severity (Reported): ${incident.severity}
      Type: ${incident.type}

      Provide a JSON response with:
      - priority: Re-evaluated priority (Low, Medium, High, Critical).
      - requiredResources: List of agency types needed (e.g., "Fire Dept", "Ambulance").
      - actionPlan: A list of 3-5 immediate steps for the coordinator.
      - estimatedRisk: A brief risk assessment (e.g., "High risk of spread").
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            priority: { type: Type.STRING },
            requiredResources: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            actionPlan: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            estimatedRisk: { type: Type.STRING }
          },
          required: ["priority", "requiredResources", "actionPlan", "estimatedRisk"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;

    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
};
