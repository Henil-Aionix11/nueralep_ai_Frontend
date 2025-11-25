import { apiClient } from './client';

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

export const chatApi = {
  getChats: async (agentName?: string): Promise<Chat[]> => {
    const query = agentName ? `?agent_name=${encodeURIComponent(agentName)}` : '';
    const raw = await apiClient.get(`/tenant/chats${query}`);
    const response = raw.data ?? raw;
    return response?.result?.data?.chats ?? [];
  },
  createChat: async (agentName: string): Promise<Chat> => {
    const raw = await apiClient.post('/tenant/chats', { agent_name: agentName });
    const response = raw.data ?? raw;
    return response?.result?.data ?? null;
  },
  getChatDetail: async (chatId: number) => {
    const raw = await apiClient.get(`/tenant/chats/${chatId}`);
    const response = raw.data ?? raw;
    return response?.result?.data ?? { chat: null, messages: [] };
  },
  sendMessage: async (chatId: number, content: string) => {
    const raw = await apiClient.post(`/tenant/chats/${chatId}/messages`, { content });
    const response = raw.data ?? raw;
    return response?.result?.data ?? {};
  },
  deleteChat: async (chatId: number) => {
    const raw = await apiClient.delete(`/tenant/chats/${chatId}`);
    const response = raw.data ?? raw;
    if (response?.status !== 200) throw new Error('Failed to delete chat');
    return response;
  },
};
