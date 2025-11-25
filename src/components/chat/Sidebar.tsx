'use client';

import {
  useState,
  useRef,
  useEffect,
  MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { useRouter, usePathname } from 'next/navigation';
import { useChatStore } from '@/store/chatStore';
import {
  Trash2,
  MessageSquare,
  Plus,
  LogOut,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils/cn';

const MIN_WIDTH = 260;
const MAX_WIDTH = 420;
const COLLAPSED_WIDTH = 72;

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    agents,
    chats,
    filteredAgentId,
    setFilteredAgent,
    deleteChat,
    createNewChat,
    resetStore,
  } = useChatStore();
  const { tenantName, tenantEmail, logoutTenant } = useAuthStore();

  const sidebarRef = useRef<HTMLDivElement>(null);
  const [sidebarWidth, setSidebarWidth] = useState(300);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const initials =
    (tenantName || tenantEmail || 'User')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U';

  const filteredAgentName = filteredAgentId
    ? agents.find((a) => a.id === filteredAgentId)?.name
    : null;

  const displayedAgents = agents.slice(0, 3);
  const remainingAgents =
    agents.length > displayedAgents.length
      ? agents.length - displayedAgents.length
      : 0;

  useEffect(() => setMounted(true), []);

  const handleLogout = () => {
    resetStore();
    logoutTenant();
    router.push('/login');
  };

  const handleAgentClick = (agentId: number) => {
    const agent = agents.find((a) => a.id === agentId);
    if (!agent) return;

    createNewChat(agent, (chatId) => {
      router.push(`/tenant/chat/${chatId}`);
      setFilteredAgent(agentId);
    });
  };

  const handleDeleteChat = (
    chatId: number,
    e: ReactMouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();

    let nextChatId: number | null = null;
    if (pathname.includes(chatId.toString())) {
      const currentIndex = chats.findIndex((c) => c.id === chatId);
      if (currentIndex > 0) {
        nextChatId = chats[currentIndex - 1].id;
      } else if (currentIndex < chats.length - 1) {
        nextChatId = chats[currentIndex + 1].id;
      }
    }

    deleteChat(chatId, () => {
      if (pathname.includes(chatId.toString())) {
        if (nextChatId) {
          router.push(`/tenant/chat/${nextChatId}`);
        } else {
          router.push('/tenant/chat');
        }
      }
    });
  };

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      if (!prev) {
        setIsProfileOpen(false);
      }
      return !prev;
    });
  };

  const startResizing = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (isCollapsed) return;
    event.preventDefault();
    event.stopPropagation();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (!sidebarRef.current) return;
      const sidebarLeft = sidebarRef.current.getBoundingClientRect().left;
      const newWidth = event.clientX - sidebarLeft;
      const constrainedWidth = Math.min(
        Math.max(newWidth, MIN_WIDTH),
        MAX_WIDTH
      );
      setSidebarWidth(constrainedWidth);
    };

    const stopResizing = () => setIsResizing(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', stopResizing);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing]);

  useEffect(() => {
    if (!isProfileOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isProfileOpen]);

  const renderAgents = () => (
    <div className="flex-shrink-0 max-h-[38%] overflow-y-auto px-4 py-4 scrollbar-thin scrollbar-thumb-gray-200/80 scrollbar-track-transparent">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
            Agents
          </p>
        </div>
          </div>
      {agents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => handleAgentClick(agent.id)}
          className="group flex w-full items-center justify-between rounded-2xl border border-transparent bg-white/70 px-4 py-2.5 text-sm font-medium text-gray-700 shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-all hover:border-indigo-100 hover:bg-indigo-50/60 hover:text-gray-900"
            >
          <span className="truncate">{agent.name}</span>
            </button>
          ))}
      {!agents.length && (
        <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-400">
          No agents assigned yet
        </div>
      )}
        </div>
  );

  const renderRecentChats = () => (
    <div className="flex-1 overflow-y-auto px-4 py-4 scrollbar-thin scrollbar-thumb-gray-200/80 scrollbar-track-transparent">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
            Recent
          </p>
          {filteredAgentName && (
            <>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                {filteredAgentName}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                Chat History
              </span>
            </>
          )}
        </div>
            {filteredAgentName && (
              <button
            onClick={(e) => {
              e.stopPropagation();
              setFilteredAgent(null);
            }}
            className="text-[11px] font-semibold text-indigo-600 transition-colors hover:text-indigo-500"
              >
                Clear
              </button>
            )}
          </div>
          {chats.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-400">
          <MessageSquare className="mx-auto mb-3 h-6 w-6 text-gray-300" />
              <p>No chats yet</p>
          <p className="text-xs text-gray-400">Start from an agent above</p>
            </div>
          ) : (
        chats.map((chat) => {
          const isActive = pathname.endsWith(`/${chat.id}`);
          return (
              <div
                key={chat.id}
              className={cn(
                'group relative mb-2 flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-2.5 transition-all',
                isActive
                  ? 'border-indigo-100 bg-indigo-50 text-gray-900 shadow-[0_1px_3px_rgba(79,70,229,0.18)]'
                  : 'border-transparent bg-gray-50/70 text-gray-700 hover:border-gray-200 hover:bg-white'
              )}
                onClick={() => router.push(`/tenant/chat/${chat.id}`)}
              >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-gray-500 shadow-sm">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {chat.title || chat.agent_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {chat.updated_at
                      ? new Date(chat.updated_at).toLocaleDateString()
                      : 'Just now'}
                  </p>
                </div>
                </div>
                <button
                className="ml-2 rounded-full p-1 opacity-0 transition-all hover:bg-red-50 group-hover:opacity-100 focus:opacity-100"
                  onClick={(e) => handleDeleteChat(chat.id, e)}
                title="Delete chat"
              >
                <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
              </button>
            </div>
          );
        })
      )}
    </div>
  );

  const renderProfile = () => (
    <div className="w-full border-t border-gray-100 bg-gradient-to-br from-white to-gray-50 px-4 py-4">
      <button
        type="button"
        onClick={() => setIsProfileOpen(true)}
        className="flex w-full items-center gap-3 rounded-2xl border border-transparent px-1 py-1 text-left transition-all hover:border-gray-200"
        aria-label="Open profile"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-900/5 text-base font-semibold text-gray-800">
          {initials}
        </div>
        {!isCollapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {tenantName || 'Tenant User'}
            </p>
            <p className="truncate text-xs text-gray-500">
              {tenantEmail || 'user@email.com'}
            </p>
          </div>
        )}
      </button>
      <button
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition-all hover:border-gray-300 hover:bg-white"
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4" />
        {!isCollapsed && <span>Logout</span>}
                </button>
              </div>
  );

  const profileModal =
    mounted && isProfileOpen
      ? createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-sm"
            onClick={() => setIsProfileOpen(false)}
          >
            <div
              className="relative w-full max-w-2xl rounded-[32px] bg-white shadow-[0_35px_80px_rgba(15,23,42,0.25)]"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="absolute right-6 top-6 rounded-full border border-gray-200 p-2 text-gray-500 transition hover:text-gray-900"
                onClick={() => setIsProfileOpen(false)}
                aria-label="Close profile"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="border-b border-gray-100 px-10 pb-8 pt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-indigo-500">
                  NeuralERP Agent
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-900/5 text-xl font-semibold text-gray-800">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-2xl font-semibold text-gray-900">
                      {tenantName || 'Tenant User'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {tenantEmail || 'No email provided'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 px-10 py-8 text-gray-700 sm:grid-cols-2">
                <div className="rounded-3xl border border-gray-100 bg-gray-50/60 px-4 py-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                    Agents
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-gray-900">
                    {agents.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    Connected NeuralERP agents
                  </p>
                </div>
                <div className="rounded-3xl border border-gray-100 bg-gray-50/60 px-4 py-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                    Chats
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-gray-900">
                    {chats.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    Active conversations
                  </p>
                </div>
              </div>

              <div className="px-10 pb-10">
                <div className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-[0_10px_30px_rgba(15,23,42,0.07)]">
                  <p className="text-sm font-semibold text-gray-900">
                    Assigned agents
                  </p>
                  <p className="text-xs text-gray-500">
                    Tap an agent in the sidebar to open a focused chat
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {agents.length ? (
                      agents.map((agent) => (
                        <span
                          key={agent.id}
                          className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600"
                        >
                          {agent.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">
                        No agents added yet
                      </span>
          )}
        </div>
      </div>
          </div>
        </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <aside
        ref={sidebarRef}
        className={cn(
          'relative flex h-full flex-col border-r border-gray-100 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-[width] duration-200 ease-out',
          isCollapsed && 'items-center'
        )}
        style={{ width: isCollapsed ? COLLAPSED_WIDTH : sidebarWidth }}
      >
      <div className="flex w-full items-center justify-between border-b border-gray-100 px-4 py-3">
        {!isCollapsed && (
          <div>
            <p className="text-sm font-semibold text-gray-900">NeuralERP Agent</p>
            <p className="text-xs text-gray-500">Multi-tenant chat agent</p>
          </div>
        )}
        <button
          type="button"
          onClick={toggleCollapse}
          className="rounded-full border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-gray-500 transition-all hover:border-gray-300 hover:text-gray-900"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? '>>' : '<<'}
        </button>
      </div>

      {isCollapsed ? (
        <div className="flex h-full flex-1 flex-col items-center justify-end pb-6">
        <button
            className="rounded-full border border-gray-200 p-2 text-gray-500 hover:text-gray-900"
          onClick={handleLogout}
            title="Logout"
        >
            <LogOut className="h-4 w-4" />
        </button>
      </div>
      ) : (
        <>
          <div className="flex flex-1 flex-col overflow-hidden bg-white">
            {renderAgents()}
            {renderRecentChats()}
          </div>
          {renderProfile()}
        </>
      )}

        {!isCollapsed && (
          <div
            className={cn(
              'absolute top-0 -right-1 h-full w-2 cursor-col-resize select-none rounded-full transition-colors',
              isResizing
                ? 'bg-indigo-200'
                : 'bg-transparent hover:bg-indigo-100/70'
            )}
            onMouseDown={startResizing}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
          />
        )}
    </aside>
      {profileModal}
    </>
  );
}
