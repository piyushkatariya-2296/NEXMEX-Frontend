'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  ShieldAlert, 
  PlusCircle, 
  Calendar, 
  Wrench, 
  ArrowRight,
  Activity
} from 'lucide-react';
import api from '@/lib/api';
import { ActivityLog } from '@/lib/types';

interface KPICounts {
  available: number;
  allocated: number;
  active_bookings: number;
  pending_transfers: number;
  under_maintenance: number;
}

interface OverdueItem {
  id: number;
  asset_tag?: string;
  asset_name: string;
  holder_name?: string;
  booked_by?: string;
  booked_by_name?: string;
  resource_name?: string;
  start_time?: string;
  end_time?: string;
  expected_return_date?: string;
  issue?: string;
  priority?: string;
}

export default function DashboardOverview() {
  const setActiveView = useAppStore((state) => state.setActiveView);
  const simulatedRole = useAppStore((state) => state.simulatedRole);
  const currentUser = useAppStore((state) => state.currentUser);
  
  const [counts, setCounts] = useState<KPICounts>({
    available: 0,
    allocated: 0,
    active_bookings: 0,
    pending_transfers: 0,
    under_maintenance: 0
  });
  
  const [overdue, setOverdue] = useState<{
    allocations: OverdueItem[];
    bookings: OverdueItem[];
    maintenance: OverdueItem[];
  }>({
    allocations: [],
    bookings: [],
    maintenance: []
  });
  
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const kpiRes = await api.get('/api/reports/dashboard-kpis');
      setCounts(kpiRes.data.counts);
      setOverdue(kpiRes.data.overdue);

      const logsRes = await api.get('/api/logs');
      setRecentLogs(logsRes.data.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard KPIs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [simulatedRole]); // Refetch when role simulator updates!

  const totalOverdue = overdue.allocations.length + overdue.bookings.length + overdue.maintenance.length;
  const currentRole = simulatedRole || currentUser?.role || 'employee';

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-tight">Enterprise Asset Control</h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">AssetFlow Resource Management Suite</p>
        </div>
        <button 
          onClick={fetchDashboardData}
          className="px-3.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/5 text-xs text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
        >
          Refresh Data
        </button>
      </div>

      {/* Overdue Warning glass Banner (Renders separately at top in bright warning red glass) */}
      {totalOverdue > 0 && (
        <div className="relative rounded-2xl overflow-hidden border border-red-500/20 bg-gradient-to-r from-red-950/20 via-red-900/10 to-transparent p-5 backdrop-blur-xl animate-fadeIn shadow-2xl">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 flex-shrink-0">
              <ShieldAlert className="w-5.5 h-5.5" />
            </div>
            <div className="flex-grow space-y-3">
              <div>
                <h3 className="text-sm font-bold text-red-400 font-display">Action Required: {totalOverdue} Overdue items flagged</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  System monitors have flagged expired physical asset allocations or late bookings. Retainers have been notified.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {overdue.allocations.map(al => (
                  <div key={al.id} className="bg-red-950/20 border border-red-500/10 rounded-xl p-3 text-xs flex flex-col justify-between">
                    <div>
                      <span className="font-mono text-red-400 font-bold block">{al.asset_tag}</span>
                      <p className="font-semibold text-slate-200 mt-1">{al.asset_name}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Holder: {al.holder_name}</span>
                      <span className="text-red-400/80 font-bold">Due {al.expected_return_date ? new Date(al.expected_return_date).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                ))}
                {overdue.bookings.map(bk => (
                  <div key={bk.id} className="bg-red-950/20 border border-red-500/10 rounded-xl p-3 text-xs flex flex-col justify-between">
                    <div>
                      <span className="text-red-400 uppercase tracking-widest text-[9px] font-bold font-mono">Expired Booking</span>
                      <p className="font-semibold text-slate-200 mt-1">{bk.resource_name}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Booked: {bk.booked_by}</span>
                      <span className="text-red-400/80 font-bold">Ended {bk.end_time ? new Date(bk.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards row */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/[0.02] border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          
          <div className="group bg-white/[0.02] border border-white/5 hover:border-emerald-500/20 rounded-2xl p-5 backdrop-blur-md shadow-lg transition-all duration-300 hover:-translate-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Available</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display text-emerald-400 tracking-tight font-mono">{counts.available}</span>
              <span className="text-[10px] text-slate-600 font-mono">units</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-mono">Ready for deployment</p>
          </div>

          <div className="group bg-white/[0.02] border border-white/5 hover:border-blue-500/20 rounded-2xl p-5 backdrop-blur-md shadow-lg transition-all duration-300 hover:-translate-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Allocated</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display text-blue-400 tracking-tight font-mono">{counts.allocated}</span>
              <span className="text-[10px] text-slate-600 font-mono">active</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-mono">Assigned to employees</p>
          </div>

          <div className="group bg-white/[0.02] border border-white/5 hover:border-amber-500/20 rounded-2xl p-5 backdrop-blur-md shadow-lg transition-all duration-300 hover:-translate-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Active Bookings</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display text-amber-400 tracking-tight font-mono">{counts.active_bookings}</span>
              <span className="text-[10px] text-slate-600 font-mono">slots</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-mono">Rooms & Vehicles reserved</p>
          </div>

          <div className="group bg-white/[0.02] border border-white/5 hover:border-indigo-500/20 rounded-2xl p-5 backdrop-blur-md shadow-lg transition-all duration-300 hover:-translate-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Pending Transfers</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display text-indigo-400 tracking-tight font-mono">{counts.pending_transfers}</span>
              <span className="text-[10px] text-slate-600 font-mono">requests</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-mono">Custodian handovers</p>
          </div>

          <div className="group bg-white/[0.02] border border-white/5 hover:border-orange-500/20 rounded-2xl p-5 backdrop-blur-md shadow-lg transition-all duration-300 hover:-translate-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Maintenance</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-display text-orange-400 tracking-tight font-mono">{counts.under_maintenance}</span>
              <span className="text-[10px] text-slate-600 font-mono">tickets</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 font-mono">In workshop/repair</p>
          </div>

        </div>
      )}

      {/* Quick Action Block */}
      <div className="bg-[#12151C] border border-white/5 rounded-2xl p-6 backdrop-blur-md shadow-lg">
        <h3 className="text-sm font-bold text-slate-200 font-display mb-4">Quick Workflows</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <button 
            onClick={() => {
              if (['admin', 'asset_manager'].includes(currentRole)) {
                setActiveView('assets');
              } else {
                alert('Access restricted to Asset Managers and Admins.');
              }
            }}
            className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-200 block">Register New Asset</span>
                <span className="text-[10px] text-slate-500">Record tags & serials</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
          </button>

          <button 
            onClick={() => setActiveView('bookings')}
            className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-200 block">Book Shared Resource</span>
                <span className="text-[10px] text-slate-500">Reserve rooms & cars</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
          </button>

          <button 
            onClick={() => setActiveView('maintenance')}
            className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-200 block">Raise Repair Ticket</span>
                <span className="text-[10px] text-slate-500">Report hardware faults</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
          </button>

        </div>
      </div>

      {/* Grid: Recent activity and system logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 cols: Recent activity */}
        <div className="lg:col-span-2 bg-[#12151C] border border-white/5 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 font-display">Recent Audit Logs</h3>
            <button 
              onClick={() => setActiveView('notifications')}
              className="text-[10px] text-slate-500 hover:text-slate-300 font-semibold font-mono"
            >
              See all activity
            </button>
          </div>
          
          <div className="divide-y divide-white/5">
            {recentLogs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 font-mono">
                No active audit entries registered yet
              </div>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-300 block">{log.action}</span>
                      <span className="text-[10px] text-slate-500 font-mono">By {log.actor_name} &bull; Type: {log.entity_type}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-600 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right col: Security info panel */}
        <div className="bg-[#12151C] border border-white/5 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 font-display">Security Policy Guard</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-body">
              All transactions are secured, audited, and logged. Changing resource states or custody registers requires authenticated permissions.
            </p>
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-500">Your Identity:</span>
                <span className="text-slate-300 font-bold">{currentUser?.email}</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-500">Active Role:</span>
                <span className="text-emerald-400 font-bold capitalize">{currentRole}</span>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/5 text-[10px] text-slate-500 font-mono text-center">
            Secured via JSON Web Tokens
          </div>
        </div>

      </div>

    </div>
  );
}
