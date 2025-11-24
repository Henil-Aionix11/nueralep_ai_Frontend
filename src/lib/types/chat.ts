// src/lib/types/chat.ts
export interface Chat {
  id: number;
  tenant_id: number;
  agent_name: string;
  title: string;
  created_at: string;
  updated_at: string;
  last_message?: string | null;
  last_message_at?: string | null;
}

export interface ChatMessage {
  id: number;
  chat_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}
