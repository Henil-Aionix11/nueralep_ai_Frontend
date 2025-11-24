'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import Sidebar from '@/components/chat/Sidebar';
import ChatWindow from '@/components/chat/ChatWindow';
import { Spinner } from '@/components/ui/Spinner';

export default function TenantChatDynamicPage() {
  const { chatId } = useParams() as { chatId: string };
  const {
    initializeStore,
    selectChat,
    chats,
    loading,
    isInitialized,
  } = useChatStore();

  useEffect(() => {
    if (!isInitialized) {
      initializeStore();
    }
  }, [isInitialized]);

  useEffect(() => {
    if (chats.length > 0 && chatId) {
      const chat = chats.find((c) => c.id === Number(chatId));
      if (chat) {
        selectChat(chat);
      }
    }
  }, [chats, chatId]);

  if (loading && !isInitialized) {
    return (
      <div className="flex min-h-screen w-full justify-center items-center bg-[#fafbfc]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <ChatWindow />
      </main>
    </>
  );
}
