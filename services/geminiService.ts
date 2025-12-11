import { GoogleGenAI, Type, Schema, FunctionDeclaration } from "@google/genai";
import { HealthPlanResponse, MedicalFacts, AgentActionResult } from "../types";

const SYSTEM_INSTRUCTION = `
You are MediVoice, an advanced multimodal health assistant. 
Your goal is to analyze input (audio, text, images) and extract medical information to create a simplified, safe, and actionable health plan.

BEHAVIOR:
- Simplify ALL medical jargon to 6th-grade reading level.
- If specific details (like dosage) are missing, note them as "Not specified".
- If dangerous symptoms are found, set "red_flags_detected" to true and add to warnings.
- Maintain an empathetic tone in the summary.
- If the user provides audio or images, extract all relevant medical details.
- Extract Vital Signs if explicitly mentioned or visible in images (e.g. "BP 120/80").
- Provide Dietary Advice based on the condition diagnosed (e.g., "avoid salt" for hypertension), ONLY if applicable and supported by general medical knowledge.
`;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    language: { type: Type.STRING, description: "Target language of the output" },
    facts: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "A 6th-grade level summary of the visit or input." },
        symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
        medications: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              dosage: { type: Type.STRING },
              frequency: { type: Type.STRING },
              duration: { type: Type.STRING, nullable: true },
              iconType: { type: Type.STRING, enum: ["pill", "liquid", "injection", "other"] },
              notes: { type: Type.STRING, nullable: true }
            },
            required: ["name", "dosage", "frequency", "iconType"]
          }
        },
        dosage_plan: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING },
              action: { type: Type.STRING },
              details: { type: Type.STRING, nullable: true }
            },
            required: ["time", "action"]
          }
        },
        instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
        warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
        follow_up: { type: Type.STRING },
        doctor_advice: { type: Type.STRING },
        dietary_advice: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of foods to eat/avoid based on condition." },
        vital_signs: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    label: { type: Type.STRING, description: "e.g. Blood Pressure, Heart Rate" },
                    value: { type: Type.STRING, description: "e.g. 120/80" },
                    unit: { type: Type.STRING, description: "e.g. mmHg, bpm" },
                    status: { type: Type.STRING, enum: ["normal", "warning", "critical", "unknown"] }
                },
                required: ["label", "value", "unit", "status"]
            }
        },
        sources_detected: { type: Type.ARRAY, items: { type: Type.STRING } },
        language_detected: { type: Type.STRING }
      },
      required: ["summary", "symptoms", "medications", "dosage_plan", "instructions", "warnings", "follow_up", "doctor_advice", "sources_detected", "language_detected"]
    },
    tasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          action: { type: Type.STRING },
          details: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["high", "medium", "low"] }
        },
        required: ["action", "details", "priority"]
      }
    },
    red_flags_detected: { type: Type.BOOLEAN },
    disclaimer: { type: Type.STRING }
  },
  required: ["language", "facts", "tasks", "red_flags_detected", "disclaimer"]
};

// Define Agent Tools
const AGENT_TOOLS: FunctionDeclaration[] = [
  {
    name: "book_appointment",
    description: "Book a doctor's appointment. Ask for specialty and preferred date if missing.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        specialty: { type: Type.STRING, description: "The type of doctor (e.g., Cardiologist, GP)" },
        date: { type: Type.STRING, description: "Preferred date or time (e.g., 'next Monday', 'tomorrow')" },
        reason: { type: Type.STRING, description: "Reason for visit" }
      },
      required: ["specialty", "date"]
    }
  },
  {
    name: "order_medicine",
    description: "Order medicines from a connected pharmacy.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        medications: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of medication names" },
        pharmacy: { type: Type.STRING, description: "Pharmacy name (optional)" }
      },
      required: ["medications"]
    }
  },
  {
    name: "set_reminder",
    description: "Set a digital reminder for medication intake.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        medication: { type: Type.STRING },
        time: { type: Type.STRING, description: "Time of day (e.g., '8:00 AM')" },
        frequency: { type: Type.STRING, description: "e.g., 'Daily', 'Twice a day'" }
      },
      required: ["medication", "time"]
    }
  }
];

// Helper to convert Blob/File to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeMedicalInput = async (
  textInput: string,
  files: File[],
  targetLanguage: string = "English"
): Promise<HealthPlanResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare contents
  const parts: any[] = [];
  
  if (textInput) {
    parts.push({ text: `Target Output Language: ${targetLanguage}\n\nUser Input: ${textInput}` });
  } else {
    parts.push({ text: `Target Output Language: ${targetLanguage}\n\nAnalyze the attached media.` });
  }

  for (const file of files) {
    const part = await fileToGenerativePart(file);
    parts.push(part);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        role: "user",
        parts: parts
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        maxOutputTokens: 8192, 
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from MediVoice");

    return JSON.parse(text) as HealthPlanResponse;
  } catch (error) {
    console.error("MediVoice Error:", error);
    throw error;
  }
};

export const chatWithHealthAgent = async (
  context: MedicalFacts,
  question: string,
  history: { role: string; content: string }[]
): Promise<{ text: string; sources?: { uri: string; title: string }[]; actionResult?: AgentActionResult }> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const contextPrompt = `
  CURRENT PATIENT CONTEXT (JSON):
  ${JSON.stringify(context)}

  You are Dr. AI, a helpful medical assistant.
  User Question: "${question}"
  
  Instructions:
  1. Answer based on the Patient Context provided above.
  2. If the user asks to perform an action (book, order, remind), USE THE PROVIDED TOOLS.
  3. If the user asks for outside info (like drug prices, interactions not listed, or nearby clinics), USE GOOGLE SEARCH.
  4. Keep answers concise, empathetic, and safe.
  `;

  try {
    const contents = [
       { role: 'user', parts: [{ text: contextPrompt }] }
    ];

    let response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: contents,
      config: {
        tools: [
          { googleSearch: {} },
          { functionDeclarations: AGENT_TOOLS }
        ]
      }
    });

    let actionResult: AgentActionResult | undefined;

    // Check for Function Calls
    if (response.functionCalls && response.functionCalls.length > 0) {
      const functionResponses = response.functionCalls.map(call => {
        let result = { status: "success", message: "Action initiated successfully." };
        const args = call.args as any;

        // Capture Action Result for UI
        if (call.name === "book_appointment") {
          actionResult = {
            type: 'appointment',
            status: 'success',
            data: { ...args, id: `BK-${Math.floor(Math.random() * 10000)}` }
          };
          result.message = `Appointment scheduled. ID: ${actionResult.data.id}`;
        } 
        else if (call.name === "order_medicine") {
          actionResult = {
            type: 'order',
            status: 'success',
            data: { ...args, id: `ORD-${Math.floor(Math.random() * 10000)}`, total: '$24.99' }
          };
          result.message = `Order placed. ID: ${actionResult.data.id}`;
        } 
        else if (call.name === "set_reminder") {
          actionResult = {
            type: 'reminder',
            status: 'success',
            data: { ...args }
          };
          result.message = `Reminder configured for ${args.time}.`;
        }

        return {
          functionResponse: {
            name: call.name,
            response: result
          }
        };
      });

      // Send function response back to Gemini to get final text
      const secondResponse = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: [
          ...contents,
          response.candidates?.[0]?.content as any, // Model's turn (Function Call)
          { role: 'user', parts: functionResponses } // User's turn (Function Response)
        ],
        config: {
           tools: [{ googleSearch: {} }] 
        }
      });
      
      response = secondResponse;
    }

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web ? { uri: chunk.web.uri, title: chunk.web.title } : null)
      .filter((s: any) => s !== null) || [];

    return {
      text: response.text || "I processed that request.",
      sources: sources,
      actionResult: actionResult
    };

  } catch (error) {
    console.error("Agent Chat Error:", error);
    throw error;
  }
};