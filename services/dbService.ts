
import { ChatMessage, Appointment } from '../types';

const CHAT_KEY = 'vet_chat_history';
const APP_KEY = 'vet_appointments';

export const dbService = {
  saveMessage: (sessionId: string, message: ChatMessage) => {
    const history = JSON.parse(localStorage.getItem(CHAT_KEY) || '{}');
    if (!history[sessionId]) history[sessionId] = [];
    history[sessionId].push(message);
    localStorage.setItem(CHAT_KEY, JSON.stringify(history));
    console.log('[DB Mock] Message Saved to MongoDB (Simulated)');
  },

  getChatHistory: (sessionId: string): ChatMessage[] => {
    const history = JSON.parse(localStorage.getItem(CHAT_KEY) || '{}');
    return history[sessionId] || [];
  },

  saveAppointment: (appointment: Appointment) => {
    const apps = JSON.parse(localStorage.getItem(APP_KEY) || '[]');
    apps.push(appointment);
    localStorage.setItem(APP_KEY, JSON.stringify(apps));
    console.log('[DB Mock] Appointment Saved to MongoDB (Simulated)', appointment);
    return true;
  },

  getAppointments: (): Appointment[] => {
    return JSON.parse(localStorage.getItem(APP_KEY) || '[]');
  }
};
