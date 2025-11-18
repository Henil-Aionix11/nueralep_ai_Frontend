'use client';

import { Toaster } from 'sonner';

export function Toast() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'white',
          color: '#111827',
          border: '1px solid #e5e7eb',
        },
        className: 'shadow-lg',
      }}
    />
  );
}
