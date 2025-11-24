'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import { Spinner } from '@/components/ui/Spinner';

export default function TenantChatIndexPage() {
  const router = useRouter();
  const {
    initializeStore,
    chats,
    agents,
    loading,
    isInitialized,
    createNewChat
  } = useChatStore();

  const isCreatingRef = useRef(false);
  const initRef = useRef(false);

  useEffect(() => {
    // Check if we have a token before initializing
    const token = document.cookie.split('; ').find(row => row.startsWith('tenant_token='))?.split('=')[1] ||
      localStorage.getItem('tenant_token');

    if (!token) {
     
      router.push('/login');
      return;
    }

    // Only initialize once per mount
    if (!initRef.current && !isInitialized) {
      initRef.current = true;
      
      initializeStore();
    }
  }, []);

  useEffect(() => {
    // Wait for initialization to complete
    if (!isInitialized || loading) {
      
      return;
    }

   

    if (chats.length > 0) {
      // If chats exist, redirect to the first one
     
      router.replace(`/tenant/chat/${chats[0].id}`);
    } else if (agents.length > 0 && !isCreatingRef.current) {
      // If no chats but agents exist, auto-create one with the first agent
      isCreatingRef.current = true;
      
      createNewChat(agents[0], (chatId) => {
        
        router.replace(`/tenant/chat/${chatId}`);
      });
    } else if (agents.length === 0) {
      
    }
  }, [chats, agents, loading, isInitialized, router, createNewChat]);

  // Show spinner while checking/creating
  return (
    <div className="flex min-h-screen w-full justify-center items-center bg-[#fafbfc]">
      <Spinner size="lg" />
      <span className="ml-3 text-gray-500">Loading chats...</span>
    </div>
  );
}
