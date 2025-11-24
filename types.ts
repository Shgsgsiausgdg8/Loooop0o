export enum AppView {
  LANDING = 'LANDING',
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
}

export interface User {
  id: string;
  name: string;
  phone: string;
  password?: string; // In real app, never store plain text
  createdAt: number;
  isPro: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isLoading?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  createdAt: number;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface AppSettings {
  darkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  systemInstruction: string;
}