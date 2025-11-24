'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import { Modal } from '@/components/ui/Modal';
import { ChevronDown, Check } from 'lucide-react';

export default function NewChatModal() {
  const router = useRouter();
  const {
    agents,
    isNewChatModalOpen,
    closeNewChatModal,
    createNewChat,
    loading,
  } = useChatStore();
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleCreate = async () => {
    if (selectedAgentId != null) {
      const agent = agents.find((a) => a.id === selectedAgentId);
      if (agent) {
        createNewChat(agent, (chatId) => {
          router.push(`/tenant/chat/${chatId}`);
          closeNewChatModal();
          setSelectedAgentId(null);
          setIsDropdownOpen(false);
        });
      }
    }
  };

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);

  return (
    <Modal isOpen={isNewChatModalOpen} onClose={closeNewChatModal} title="Start a New Chat">
      <div className="py-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select an Agent
        </label>

        {/* Custom Dropdown */}
        <div className="relative" ref={dropdownRef}>
          {/* Dropdown Button */}
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            disabled={loading}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 pr-10 text-left text-gray-900 focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors cursor-pointer hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className={selectedAgent ? 'text-gray-900' : 'text-gray-400'}>
              {selectedAgent ? selectedAgent.name : 'Choose an agent...'}
            </span>
          </button>

          {/* Dropdown Icon */}
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
            <ChevronDown className={`h-4 w-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </div>

          {/* Dropdown List */}
          {isDropdownOpen && (
            <div className="absolute z-50 mt-2 w-full rounded-xl border border-gray-200 bg-white shadow-xl max-h-60 overflow-y-auto">
              {agents.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500 text-center">
                  No agents available
                </div>
              ) : (
                agents.map((agent) => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => {
                      setSelectedAgentId(agent.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center justify-between ${selectedAgentId === agent.id
                        ? 'bg-gray-50 text-gray-900 font-medium'
                        : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <span>{agent.name}</span>
                    {selectedAgentId === agent.id && (
                      <Check className="h-4 w-4 text-black" />
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <button
          className="mt-6 w-full rounded-xl bg-black text-white py-3.5 font-semibold hover:bg-gray-800 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-200"
          disabled={loading || selectedAgentId == null}
          onClick={handleCreate}
          type="button"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Creating...</span>
            </div>
          ) : (
            'Start Conversation'
          )}
        </button>
      </div>
    </Modal>
  );
}
