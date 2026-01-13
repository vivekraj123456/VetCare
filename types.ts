
export enum MessageRole {
  USER = 'user',
  BOT = 'bot',
  SYSTEM = 'system'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  quickReplies?: string[];
}

export interface Appointment {
  ownerName: string;
  petName: string;
  phoneNumber: string;
  dateTime: string;
  sessionId: string;
  createdAt: Date;
}

export interface ChatbotConfig {
  userId?: string;
  userName?: string;
  petName?: string;
  source?: string;
}

declare global {
  interface Window {
    VetChatbotConfig?: ChatbotConfig;
  }
}
