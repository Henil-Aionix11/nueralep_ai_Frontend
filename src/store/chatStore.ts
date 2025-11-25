import { create } from 'zustand';
import { toast } from 'sonner';
import { Agent } from '@/lib/api/agent';
import { Chat, ChatMessage, chatApi } from '@/lib/api/chat';
import { agentApi } from '@/lib/api/agent';
import { tenantsApi, DatasetPreviewResponse } from '@/lib/api/tenants';

interface ChatState {
  agents: Agent[];
  chats: Chat[];
  selectedAgent: Agent | null;
  filteredAgentId: number | null;
  selectedChat: Chat | null;
  loading: boolean;
  error: string | null;
  isNewChatModalOpen: boolean;
  messages: ChatMessage[];
  messagesLoading: boolean;
  sendLoading: boolean;
  isInitialized: boolean;
  datasetPreview: DatasetPreviewResponse | null;
  datasetLoading: boolean;
  datasetUploadLoading: boolean;
  previewPanelWidth: number;
  isPreviewPanelCollapsed: boolean;
  fetchAgents: () => Promise<void>;
  fetchChats: (agentName?: string) => Promise<void>;
  selectAgent: (agent: Agent | null) => void;
  setFilteredAgent: (agentId: number | null) => void;
  selectChat: (chat: Chat | null) => void;
  fetchChatMessages: (chatId: number, background?: boolean) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  openNewChatModal: () => void;
  closeNewChatModal: () => void;
  createNewChat: (agent: Agent, onSuccess: (chatId: number) => void) => Promise<void>;
  deleteChat: (chatId: number, onSuccess: () => void) => Promise<void>;
  initializeStore: () => Promise<void>;
  resetStore: () => void;
  fetchDatasetPreview: (force?: boolean) => Promise<void>;
  uploadDataset: (file: File) => Promise<void>;
  setDatasetPanelWidth: (width: number) => void;
  toggleDatasetPanel: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  agents: [],
  chats: [],
  selectedAgent: null,
  filteredAgentId: null,
  selectedChat: null,
  loading: false,
  error: null,
  isNewChatModalOpen: false,
  messages: [],
  messagesLoading: false,
  sendLoading: false,
  isInitialized: false,
  datasetPreview: null,
  datasetLoading: false,
  datasetUploadLoading: false,
  previewPanelWidth: 360,
  isPreviewPanelCollapsed: false,

  fetchAgents: async () => {
    try {
    
      const agents = await agentApi.getAgents();
     
      set({ agents });
    } catch (err: any) {
      console.error(' Failed to fetch agents:', err);
      console.error('Error details:', err.response?.data || err.message);
    }
  },

  fetchChats: async (agentName?: string) => {
    try {
      const { filteredAgentId, agents } = get();
      const resolvedAgentName =
        agentName ??
        (filteredAgentId
          ? agents.find((agent) => agent.id === filteredAgentId)?.name
          : undefined);

      const chats = await chatApi.getChats(resolvedAgentName);
      set({ chats });
    } catch (err: any) {
      console.error('Failed to fetch chats:', err);
    }
  },

  fetchChatMessages: async (chatId, background = false) => {
    if (!background) {
      set({ messagesLoading: true });
    }
    try {
      const data = await chatApi.getChatDetail(chatId);
      set({ messages: data.messages, messagesLoading: false });
    } catch {
      if (!background) {
        set({ messages: [], messagesLoading: false });
      }
      // Don't show error toast on background fetch to avoid spamming
      if (!background) toast.error('Could not fetch chat history');
    }
  },

  selectChat: (chat) => {
    set({ selectedChat: chat });
    if (chat) get().fetchChatMessages(chat.id);
  },

  sendMessage: async (content) => {
    const { selectedChat, messages } = get();
    if (!selectedChat) return;

    // Optimistic: Add user message immediately
    const tempUserMsg: ChatMessage = {
      id: Date.now(),
      chat_id: selectedChat.id,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };

    set({
      messages: [...messages, tempUserMsg],
      sendLoading: true,
    });

    try {
      await chatApi.sendMessage(selectedChat.id, content);

      // Get real messages from server silently (background=true)
      // This prevents the loading spinner from showing again
      await get().fetchChatMessages(selectedChat.id, true);

      // Update sidebar to show new last message
      await get().fetchChats();

      set({ sendLoading: false });
    } catch {
      // Revert on error
      set({ messages, sendLoading: false });
      toast.error('Failed to send message');
    }
  },

  selectAgent: (agent) => set({ selectedAgent: agent }),

  setFilteredAgent: (agentId) => {
    set({ filteredAgentId: agentId });
    // Re-fetch chats with filter
    const { agents } = get();
    const agent = agents.find(a => a.id === agentId);
    get().fetchChats(agent?.name);
  },

  openNewChatModal: () => set({ isNewChatModalOpen: true }),
  closeNewChatModal: () => set({ isNewChatModalOpen: false }),

  createNewChat: async (agent, onSuccess) => {
    const { chats } = get();

    // Prevent duplicate empty chats per agent by reusing the draft conversation
    const existingDraft = chats.find((chat) => {
      const lastMessage = chat.last_message ?? '';
      return chat.agent_name === agent.name && lastMessage.trim() === '';
    });

    if (existingDraft) {
      set({
        selectedChat: existingDraft,
        selectedAgent: agent,
      });
      onSuccess(existingDraft.id);
      return;
    }

    set({ loading: true });
    try {
      const chat = await chatApi.createChat(agent.name);

      // Add to store
      const { chats } = get();
      set({
        chats: [chat, ...chats],
        selectedChat: chat,
        selectedAgent: agent,
        loading: false,
        isNewChatModalOpen: false
      });

      onSuccess(chat.id);
    } catch (err: any) {
      set({ loading: false });
      toast.error('Failed to start new chat');
    }
  },

  deleteChat: async (chatId, onSuccess) => {
    const { chats } = get();

    // Optimistic: Remove immediately
    const updatedChats = chats.filter(c => c.id !== chatId);
    set({ chats: updatedChats });

    try {
      await chatApi.deleteChat(chatId);
      toast.success('Chat deleted');
      onSuccess();
    } catch (err: any) {
      // Revert on error
      set({ chats });
      toast.error('Failed to delete chat');
    }
  },

  // Simple initialization - just fetch data
  initializeStore: async () => {
    const { isInitialized } = get();

    if (isInitialized) return;

    // Check if we have a valid token before trying to fetch
    const token = typeof window !== 'undefined'
      ? (document.cookie.split('; ').find(row => row.startsWith('tenant_token='))?.split('=')[1] ||
        localStorage.getItem('tenant_token'))
      : null;

    if (!token) {
     
      return;
    }

    set({ isInitialized: true, loading: true });

    try {
      await get().fetchAgents();
      await get().fetchChats();
    } catch (error) {
      console.error('Failed to initialize store:', error);
      // Reset initialization flag on error so it can be retried
      set({ isInitialized: false, error: 'Failed to load data' });
    } finally {
      set({ loading: false });
    }
  },

  resetStore: () => {
    
    set({
      agents: [],
      chats: [],
      selectedAgent: null,
      filteredAgentId: null,
      selectedChat: null,
      loading: false,
      error: null,
      isNewChatModalOpen: false,
      messages: [],
      messagesLoading: false,
      sendLoading: false,
      isInitialized: false,
      datasetPreview: null,
      datasetLoading: false,
      datasetUploadLoading: false,
      previewPanelWidth: 360,
      isPreviewPanelCollapsed: false,
    });
  },

  fetchDatasetPreview: async (force = false) => {
    const { datasetPreview, datasetLoading } = get();

    if (datasetLoading) return;
    if (datasetPreview && !force) return;

    set({ datasetLoading: true });
    try {
      const preview = await tenantsApi.getDatasetPreview();
      set({ datasetPreview: preview, datasetLoading: false });
    } catch (err: any) {
      set({ datasetPreview: null, datasetLoading: false });

      if (err?.response?.status === 404) {
        // No dataset uploaded yet - silent fallback
        return;
      }

      console.error('Failed to load dataset preview:', err);
      toast.error('Failed to load dataset preview');
    }
  },

  uploadDataset: async (file: File) => {
    set({ datasetUploadLoading: true });
    try {
      const preview = await tenantsApi.uploadDataset(file);
      set({ datasetPreview: preview, datasetLoading: false });
      toast.success('Dataset uploaded successfully');
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to upload dataset';
      toast.error(message);
      throw err;
    } finally {
      set({ datasetUploadLoading: false });
    }
  },

  setDatasetPanelWidth: (width: number) => {
    set({ previewPanelWidth: width });
  },

  toggleDatasetPanel: () => {
    set((state) => ({
      isPreviewPanelCollapsed: !state.isPreviewPanelCollapsed,
    }));
  },
}));
