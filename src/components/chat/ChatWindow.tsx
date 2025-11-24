'use client';

import { useRef, useState, useEffect } from 'react';
import { useChatStore } from '@/store/chatStore';
import { Spinner } from '@/components/ui/Spinner';
import { Loader2, Send, Upload, Bot, MessageSquare, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function ChatWindow() {
  const {
    selectedChat,
    messages,
    messagesLoading,
    sendLoading,
    sendMessage,
    uploadDataset,
    datasetUploadLoading,
  } = useChatStore();
  const { tenantName } = useAuthStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sendLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendLoading) return;
    sendMessage(input);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleUploadClick = () => {
    if (datasetUploadLoading) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await uploadDataset(file);
    } catch {
      // errors toasted in store
    } finally {
      event.target.value = '';
    }
  };

  if (!selectedChat) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 text-xl bg-white">
        <div className="p-6 rounded-2xl bg-gray-50 mb-4">
          <MessageSquare className="h-12 w-12 text-gray-300" />
        </div>
        <p>Select or start a chat from the sidebar.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full max-h-screen bg-white relative">
      {/* Header */}
      <div className="flex items-center px-8 py-4 border-b border-gray-100 bg-white z-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-600 shadow-sm">
            <Sparkles className="h-5 w-5 text-gray-700" />
          </div>
          <div>
            <h1 className="font-semibold text-gray-900">{selectedChat.agent_name}</h1>
            <p className="text-xs text-gray-500">AI Assistant</p>
          </div>
        </div>
        <div className="ml-auto">
          {/* Optional header actions */}
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-40" ref={scrollRef}>
        {messagesLoading && messages.length === 0 ? (
          <div className="w-full flex justify-center py-10"><Spinner /></div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-400 mt-20">
            <div className="h-16 w-16 bg-gray-50 rounded-2xl mx-auto flex items-center justify-center mb-4">
              <Bot className="h-8 w-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to {selectedChat.agent_name}</h2>
            <p className="text-gray-500 max-w-md mx-auto">
              I'm here to help you with your tasks. Ask me anything or upload a file to get started.
            </p>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                agentName={selectedChat.agent_name}
                userName={tenantName}
              />
            ))}
            {/* Thinking indicator */}
            {sendLoading && (
              <div className="flex gap-4 animate-in fade-in duration-300">
                <div className="h-8 w-8 rounded-full bg-gray-100 flex-shrink-0 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-gray-600" />
                </div>
                <div className="flex items-center gap-1 h-8">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent pt-10">
        <div className="max-w-4xl mx-auto">
          <form
            className="relative bg-white rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.08)] border border-gray-100 p-2 flex items-end gap-2 transition-shadow hover:shadow-[0_0_50px_rgba(0,0,0,0.12)]"
            onSubmit={handleSubmit}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={handleFileChange}
            />
            <textarea
              ref={textareaRef}
              className="flex-1 max-h-48 min-h-[44px] py-3 px-4 bg-transparent border-none focus:ring-0 resize-none text-gray-900 placeholder:text-gray-400 scrollbar-thin scrollbar-thumb-gray-200"
              placeholder={`Message ${selectedChat.agent_name}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={sendLoading}
            />
            <button
              type="button"
              onClick={handleUploadClick}
              disabled={datasetUploadLoading}
              className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-1"
              title="Upload dataset"
              aria-label="Upload dataset"
            >
              {datasetUploadLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Upload className="h-5 w-5" />
              )}
            </button>
            <button
              type="submit"
              disabled={sendLoading || !input.trim()}
              className="p-2.5 rounded-xl bg-black text-white hover:bg-gray-800 hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none transition-all duration-200 mb-1"
            >
              {sendLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg, agentName, userName }: { msg: any, agentName: string, userName?: string | null }) {
  const isUser = msg.role === 'user';

  return (
    <div className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2 duration-300 group`}>
      {/* Avatar */}
      <div className={`h-8 w-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${isUser
        ? 'bg-gray-800 text-white'
        : 'bg-gray-100 text-gray-600'
        }`}>
        {isUser ? (
          <span className="text-xs font-bold">{userName ? userName[0].toUpperCase() : 'U'}</span>
        ) : (
          <Bot className="h-5 w-5" />
        )}
      </div>

      {/* Message Content */}
      <div className={`flex flex-col max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-xs font-medium text-gray-900">
            {isUser ? (userName || 'You') : agentName}
          </span>
          <span className="text-[10px] text-gray-400">
            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <div className={`rounded-2xl px-5 py-3.5 shadow-md whitespace-pre-wrap leading-relaxed transition-all
  ${isUser
    ? 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-900 rounded-tr-lg'
    : 'bg-white border border-gray-100 text-gray-800 rounded-tl-lg'
  }`}
  style={isUser ? { boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)' } : {}}
>
  {msg.content}
</div>

      </div>

    </div>
  );
}
