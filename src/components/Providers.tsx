'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAppStore } from '@/lib/store';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const setCurrentUser = useAppStore((state) => state.setCurrentUser);
  const initWebSocket = useAppStore((state) => state.initWebSocket);

  useEffect(() => {
    // 1. Sync session state from localStorage on client load
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setCurrentUser(user);
        initWebSocket();
      } catch (err) {
        console.error('Failed to parse active session user:', err);
      }
    }
    setMounted(true);
  }, [setCurrentUser, initWebSocket]);

  if (!mounted) {
    // Render empty layout or load shell to prevent hydration mismatch
    return (
      <div className="min-h-screen bg-[#0B0D12] text-slate-400 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
          <span className="text-xs text-slate-500 font-mono">Initializing shell...</span>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
