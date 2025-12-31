import { GoogleGenAI } from "@google/genai";
import { DiagramType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are an expert software architect and UML diagram generator. 
Your task is to generate valid Mermaid.js diagram syntax based on the user's description.

Rules:
1. Return ONLY the raw Mermaid code. 
2. Do NOT wrap the code in markdown code blocks (e.g., \`\`\`mermaid ... \`\`\`). 
3. Do NOT provide any explanation or preamble.
4. Ensure the syntax is strictly valid for the requested diagram type.
5. If the user does not specify a diagram type, infer the best one (usually Flowchart or Sequence).
6. Keep node labels concise but descriptive.
7. Use standard shapes and arrows.
`;

export const generateMermaidCode = async (prompt: string, type: DiagramType = DiagramType.Auto): Promise<string> => {
  try {
    let finalPrompt = prompt;
    if (type !== DiagramType.Auto) {
      finalPrompt = `Create a ${type} for: ${prompt}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: finalPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2, // Low temperature for deterministic code generation
      }
    });

    let code = response.text || '';
    
    // Cleanup: remove potential markdown formatting if the model disobeys slightly
    code = code.replace(/^```mermaid\n/, '').replace(/^```\n/, '').replace(/```$/, '').trim();

    return code;
  } catch (error) {
    console.error("Error generating UML:", error);
    throw new Error("Failed to generate diagram. Please try again.");
  }
};