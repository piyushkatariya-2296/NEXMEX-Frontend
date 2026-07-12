'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Plus, X, Laptop, User, Calendar, Wrench, ClipboardCheck } from 'lucide-react';

export default function QuickActionPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);
  const setActiveView = useAppStore((state) => state.setActiveView);

  const currentRole = simulatedRole || currentUser?.role || 'employee';
  const isManagerOrAdmin = ['asset_manager', 'admin'].includes(currentRole);

  const handleAction = (viewName: string) => {
    setActiveView(viewName);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[90] font-body text-xs text-slate-400 select-none">
      
      {/* Floating actions stack */}
      {isOpen && (
        <div className="absolute bottom-16 right-1 flex flex-col items-end gap-2.5 mb-2 animate-slideUp">
          
          {isManagerOrAdmin && (
            <button
              onClick={() => handleAction('assets')}
              className="flex items-center gap-2 bg-[#12151C] hover:bg-white/[0.03] border border-white/10 hover:text-white px-3.5 py-2.5 rounded-full shadow-2xl transition-all cursor-pointer font-semibold group"
            >
              <span>Register New Asset</span>
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Laptop className="w-4 h-4" />
              </div>
            </button>
          )}

          {isManagerOrAdmin && (
            <button
              onClick={() => handleAction('allocations')}
              className="flex items-center gap-2 bg-[#12151C] hover:bg-white/[0.03] border border-white/10 hover:text-white px-3.5 py-2.5 rounded-full shadow-2xl transition-all cursor-pointer font-semibold group"
            >
              <span>Allocate / Checkout</span>
              <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <User className="w-4 h-4" />
              </div>
            </button>
          )}

          <button
            onClick={() => handleAction('bookings')}
            className="flex items-center gap-2 bg-[#12151C] hover:bg-white/[0.03] border border-white/10 hover:text-white px-3.5 py-2.5 rounded-full shadow-2xl transition-all cursor-pointer font-semibold group"
          >
            <span>Book Meeting Room</span>
            <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Calendar className="w-4 h-4" />
            </div>
          </button>

          <button
            onClick={() => handleAction('maintenance')}
            className="flex items-center gap-2 bg-[#12151C] hover:bg-white/[0.03] border border-white/10 hover:text-white px-3.5 py-2.5 rounded-full shadow-2xl transition-all cursor-pointer font-semibold group"
          >
            <span>Raise Fault Ticket</span>
            <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Wrench className="w-4 h-4" />
            </div>
          </button>

          {isManagerOrAdmin && (
            <button
              onClick={() => handleAction('audit')}
              className="flex items-center gap-2 bg-[#12151C] hover:bg-white/[0.03] border border-white/10 hover:text-white px-3.5 py-2.5 rounded-full shadow-2xl transition-all cursor-pointer font-semibold group"
            >
              <span>Initiate Audit Cycle</span>
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </button>
          )}

        </div>
      )}

      {/* Main Trigger Button */}
      <button 
        onClick={() => setIsOpen(prev => !prev)}
        className="w-12 h-12 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 flex items-center justify-center rounded-full shadow-xl shadow-emerald-500/10 transition-all cursor-pointer"
      >
        {isOpen ? (
          <X className="w-5 h-5 stroke-[2.5px] rotate-0 transition-transform duration-200" />
        ) : (
          <Plus className="w-5 h-5 stroke-[2.5px] rotate-90 transition-transform duration-200" />
        )}
      </button>

    </div>
  );
}
