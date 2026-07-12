'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { 
  LayoutDashboard, 
  Settings, 
  Package, 
  CornerDownRight, 
  CalendarDays, 
  Calendar,
  Wrench, 
  ClipboardCheck, 
  BarChart3, 
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';

export default function Sidebar() {
  const activeView = useAppStore((state) => state.activeView);
  const setActiveView = useAppStore((state) => state.setActiveView);
  const collapsed = useAppStore((state) => state.sidebarCollapsed);
  const setCollapsed = useAppStore((state) => state.setSidebarCollapsed);
  const currentUser = useAppStore((state) => state.currentUser);
  const logout = useAppStore((state) => state.logout);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'org-setup', name: 'Organization Setup', icon: Settings, roles: ['admin'] },
    { id: 'assets', name: 'Assets', icon: Package, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'allocations', name: 'Allocation & Transfer', icon: CornerDownRight, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'bookings', name: 'Resource Booking', icon: CalendarDays, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'calendar', name: 'Enterprise Calendar', icon: Calendar, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'maintenance', name: 'Maintenance', icon: Wrench, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'audit', name: 'Audit', icon: ClipboardCheck, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'reports', name: 'Reports', icon: BarChart3, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
    { id: 'notifications', name: 'Notifications', icon: Bell, roles: ['employee', 'department_head', 'asset_manager', 'admin'] },
  ];

  // Filter menu items by role
  const visibleItems = menuItems.filter(item => item.roles.includes(currentRole));

  return (
    <aside className={`fixed top-0 left-0 h-screen bg-[#12151C] border-r border-white/5 flex flex-col justify-between transition-all duration-300 z-50 ${collapsed ? 'w-20' : 'w-60'}`}>
      
      {/* Brand Logo Header */}
      <div>
        <div className="h-16 flex items-center px-5 gap-3 border-b border-white/5 overflow-hidden">
          <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="logo-grad-side" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
              </defs>
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10c3.12 0 5.908-1.428 7.76-3.67M22 12c0-5.523-4.477-10-10-10-1.89 0-3.662.525-5.18 1.44" stroke="url(#logo-grad-side)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M8 12a4 4 0 118 0 4 4 0 01-8 0z" fill="url(#logo-grad-side)" />
            </svg>
          </div>
          {!collapsed && (
            <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent select-none whitespace-nowrap animate-fadeIn">
              AssetFlow
            </span>
          )}
        </div>

        {/* Menu Items List */}
        <nav className="mt-6 px-3 flex flex-col gap-1.5">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group text-sm font-medium ${
                  isActive 
                    ? 'border-l-[3px] border-emerald-500 bg-emerald-500/8 text-emerald-400 font-semibold' 
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
                title={collapsed ? item.name : undefined}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105 duration-200 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {!collapsed && (
                  <span className="truncate select-none font-body">{item.name}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Settings & Logout */}
      <div className="p-3 border-t border-white/5 flex flex-col gap-2">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors text-sm font-medium"
          title={collapsed ? 'Sign Out' : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-body select-none">Sign Out</span>}
        </button>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg bg-white/[0.02] border border-white/5 text-slate-400 hover:text-slate-200 transition-colors hover:bg-white/[0.05]"
          title={collapsed ? 'Expand Menu' : 'Collapse Menu'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

    </aside>
  );
}
