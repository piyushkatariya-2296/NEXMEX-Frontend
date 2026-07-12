'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Building, 
  ChevronDown, 
  Plus, 
  Bell, 
  Home,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import api from '@/lib/api';

export default function Navbar() {
  const currentUser = useAppStore((state) => state.currentUser);
  const activeView = useAppStore((state) => state.activeView);
  const setActiveView = useAppStore((state) => state.setActiveView);
  const notifications = useAppStore((state) => state.notifications);
  const setNotifications = useAppStore((state) => state.setNotifications);
  const simulatedRole = useAppStore((state) => state.simulatedRole);
  const setSimulatedRole = useAppStore((state) => state.setSimulatedRole);
  const wsConnected = useAppStore((state) => state.wsConnected);

  const currentRole = simulatedRole || currentUser?.role || 'employee';

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showQuickActionDropdown, setShowQuickActionDropdown] = useState(false);

  // Simulated Roles list
  const roles = [
    { value: 'admin', label: 'Alice (Admin)' },
    { value: 'asset_manager', label: 'Bob (Asset Manager)' },
    { value: 'department_head', label: 'Charlie (Dept Head)' },
    { value: 'employee', label: 'John (Employee)' },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/api/notifications/read');
      const updated = notifications.map(n => ({ ...n, read: true }));
      setNotifications(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      await api.delete('/api/notifications/clear');
      setNotifications([]);
    } catch (err) {
      console.error(err);
    }
  };

  // Format activeView header name
  const viewNames: { [key: string]: string } = {
    'dashboard': 'Dashboard',
    'org-setup': 'Organization Setup',
    'assets': 'Assets Directory',
    'allocations': 'Allocation & Transfers',
    'bookings': 'Resource Bookings',
    'maintenance': 'Maintenance Kanban',
    'audit': 'Asset Audits',
    'reports': 'Analytics & Reports',
    'notifications': 'Notification Center'
  };

  return (
    <header className="sticky top-0 h-16 bg-[#0B0D12]/60 backdrop-blur-lg border-b border-white/5 flex items-center justify-between px-8 z-40 transition-all select-none">
      
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-400 font-body">
        <Home className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-slate-600">/</span>
        <span className="text-slate-200 capitalize font-semibold">{viewNames[activeView] || activeView}</span>
      </div>

      {/* Right: Quick Actions, Org, Simulated Switcher, Alerts, Profile */}
      <div className="flex items-center gap-3">
        
        {/* Connection status tag */}
        <span className={`inline-flex items-center w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} title={wsConnected ? 'WebSocket Active' : 'WebSocket Offline'} />

        {/* 1. Dev Assist Role Switcher */}
        <div className="flex items-center gap-1 bg-[#10B981]/5 border border-[#10B981]/20 rounded-full px-3 h-9 text-xs text-emerald-400 font-medium">
          <span className="opacity-70 whitespace-nowrap">Simulate Role:</span>
          <select 
            value={simulatedRole || currentUser?.role || 'employee'} 
            onChange={(e) => {
              setSimulatedRole(e.target.value);
              // Trigger reload or reset relevant views
            }}
            className="bg-transparent border-none outline-none font-semibold text-emerald-300 cursor-pointer pr-1"
          >
            {roles.map(r => (
              <option key={r.value} value={r.value} className="bg-[#12151C] text-slate-300">
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Organization Selector */}
        <div className="flex items-center gap-1.5 bg-[#12151C] border border-white/5 rounded-full px-3.5 h-9 text-xs text-slate-300 font-medium cursor-pointer hover:bg-white/[0.03] transition-colors">
          <Building className="w-3.5 h-3.5 text-emerald-400" />
          <span className="whitespace-nowrap font-body">Acme Corp HQ</span>
          <ChevronDown className="w-3 h-3 text-slate-500" />
        </div>

        {/* 3. Quick Action Button */}
        <div className="relative">
          <button 
            onClick={() => setShowQuickActionDropdown(!showQuickActionDropdown)}
            onBlur={() => setTimeout(() => setShowQuickActionDropdown(false), 200)}
            className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-full px-3.5 h-9 text-xs transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3px]" />
            <span className="whitespace-nowrap font-body">Quick Action</span>
          </button>
          
          {showQuickActionDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-[#12151C] border border-white/10 rounded-2xl shadow-xl py-2 z-50 overflow-hidden animate-slideUp">
              <button 
                onMouseDown={() => setActiveView('assets')}
                className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-white/[0.04] transition-colors"
              >
                Register New Asset
              </button>
              <button 
                onMouseDown={() => setActiveView('bookings')}
                className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-white/[0.04] transition-colors"
              >
                Book Resource
              </button>
              <button 
                onMouseDown={() => setActiveView('maintenance')}
                className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-white/[0.04] transition-colors"
              >
                Raise Maintenance Ticket
              </button>
            </div>
          )}
        </div>

        {/* 4. Notification Bell Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#12151C] border border-white/5 hover:bg-white/[0.03] hover:text-white transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-slate-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-[#0B0D12] select-none font-mono">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-[#12151C] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-slideUp">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.02]">
                <span className="text-xs font-bold text-slate-200 font-display">System Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-slate-500 font-mono">
                    No active notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className={`p-3.5 flex gap-2.5 items-start transition-colors ${notif.read ? 'opacity-60' : 'bg-white/[0.01]'}`}>
                      {notif.type === 'warning' || notif.type === 'danger' ? (
                        <AlertTriangle className="w-4.5 h-4.5 text-red-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-grow">
                        <p className="text-[11px] leading-relaxed text-slate-300 font-body">{notif.message}</p>
                        <span className="text-[9px] text-slate-500 font-mono block mt-1">
                          {new Date(notif.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-2 border-t border-white/5 bg-white/[0.01] flex items-center justify-between">
                <button 
                  onClick={() => {
                    setActiveView('notifications');
                    setShowNotifDropdown(false);
                  }}
                  className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer font-medium"
                >
                  View all
                </button>
                {notifications.length > 0 && (
                  <button 
                    onClick={handleClearAll}
                    className="text-[10px] text-slate-500 hover:text-red-400 cursor-pointer font-medium"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 5. User Profile Drawer Trigger */}
        <div className="flex items-center gap-2.5 bg-[#12151C] border border-white/5 hover:border-white/10 rounded-full pl-1.5 pr-3 h-9 text-xs transition-colors cursor-pointer select-none">
          <div className="w-6.5 h-6.5 rounded-full bg-gradient-to-tr from-emerald-400 to-blue-500 flex items-center justify-center text-[10px] font-bold text-slate-950 font-mono select-none">
            {currentUser?.name ? currentUser.name.split(' ').map(n=>n[0]).join('').toUpperCase() : 'US'}
          </div>
          <div className="flex flex-col text-left">
            <span className="font-semibold text-slate-200 truncate max-w-[80px] font-body">
              {currentUser?.name || 'User'}
            </span>
            <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
              {currentRole}
            </span>
          </div>
        </div>

      </div>

    </header>
  );
}
