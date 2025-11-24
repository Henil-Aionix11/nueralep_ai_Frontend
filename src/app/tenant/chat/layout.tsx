// src/app/tenant/chat/layout.tsx

'use client';

import Sidebar from '@/components/chat/Sidebar';
import DatasetPreviewPanel from '@/components/chat/DatasetPreviewPanel';

export default function TenantChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#fafbfc]">
      <Sidebar />
      <div className="flex flex-1 min-w-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {children}
        </div>
        <DatasetPreviewPanel />
      </div>
    </div>
  );
}
