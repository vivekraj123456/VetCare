
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { VET_SYSTEM_PROMPT } from "../constants";
import { ChatMessage, MessageRole } from "../types";

const API_KEY = process.env.API_KEY || '';

const requestAppointmentDeclaration: FunctionDeclaration = {
  name: 'request_appointment',
  description: 'Initiates the appointment booking flow.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      initialIntent: { type: Type.STRING }
    }
  }
};

const confirmBookingDeclaration: FunctionDeclaration = {
  name: 'confirm_booking',
  description: 'Saves the final appointment details.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      ownerName: { type: Type.STRING },
      petName: { type: Type.STRING },
      phoneNumber: { type: Type.STRING },
      dateTime: { type: Type.STRING }
    },
    required: ['ownerName', 'petName', 'phoneNumber', 'dateTime']
  }
};

const summarizeConversationDeclaration: FunctionDeclaration = {
  name: 'summarize_conversation',
  description: 'Generates a summary of the current chat history.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: { type: Type.STRING, description: "Why the summary is being requested." }
    }
  }
};

export class GeminiService {
  private ai: any;
  private chat: any;

  constructor(context?: string) {
    if (!API_KEY) {
      console.error("Gemini API key is missing");
    }
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
    this.chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `${VET_SYSTEM_PROMPT}\n\nUser Context: ${context || 'None'}`,
        tools: [{ functionDeclarations: [
          requestAppointmentDeclaration, 
          confirmBookingDeclaration, 
          summarizeConversationDeclaration
        ] }]
      }
    });
  }

  async sendMessage(text: string) {
    try {
      const response = await this.chat.sendMessage({ message: text });
      
      const functionCalls = response.functionCalls;
      if (functionCalls && functionCalls.length > 0) {
        return {
          type: 'function_call',
          calls: functionCalls
        };
      }

      return {
        type: 'text',
        content: response.text || "I'm sorry, I couldn't process that. How else can I help your pet today?"
      };
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}
