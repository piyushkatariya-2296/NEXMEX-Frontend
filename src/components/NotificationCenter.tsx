'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Check, 
  Trash2, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  Activity,
  User
} from 'lucide-react';
import api from '@/lib/api';
import { ActivityLog } from '@/lib/types';

export default function NotificationCenter() {
  const simulatedRole = useAppStore((state) => state.simulatedRole);
  const notifications = useAppStore((state) => state.notifications);
  const setNotifications = useAppStore((state) => state.setNotifications);

  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [activeTab, setActiveTab] = useState<'alerts' | 'logs'>('alerts');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/api/logs');
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    await Promise.all([
      fetchLogs(),
      // Notifications are already populated by WS/Provider, but we fetch to sync
      api.get('/api/notifications').then(res => setNotifications(res.data))
    ]);
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulatedRole]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  const handleMarkSingleRead = async (id: number) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
      setNotifications(updated);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Notification & Audit Logs</h1>
          <p className="text-[10px] text-slate-500 font-mono">Monitor system alerts, warnings, and transaction logs</p>
        </div>
        
        {activeTab === 'alerts' && notifications.length > 0 && (
          <div className="flex gap-2">
            <button 
              onClick={handleMarkAllRead}
              className="flex items-center gap-1 bg-[#12151C] border border-white/5 hover:border-white/10 hover:text-white rounded-full px-3.5 py-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Mark all read
            </button>
            <button 
              onClick={handleClearAll}
              className="flex items-center gap-1 bg-red-950/20 border border-red-500/20 hover:bg-red-500/10 hover:text-red-400 text-red-400 rounded-full px-3.5 py-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 gap-4">
        <button
          onClick={() => setActiveTab('alerts')}
          className={`pb-2.5 px-1 font-semibold cursor-pointer border-b-2 transition-all ${
            activeTab === 'alerts' 
              ? 'border-emerald-500 text-slate-200' 
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          My Alerts ({notifications.filter(n => !n.read).length} unread)
        </button>
        
        <button
          onClick={() => setActiveTab('logs')}
          className={`pb-2.5 px-1 font-semibold cursor-pointer border-b-2 transition-all ${
            activeTab === 'logs' 
              ? 'border-emerald-500 text-slate-200' 
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          System Transaction Logs
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono animate-pulse">Syncing logs data...</div>
      ) : (
        <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg max-h-[65vh] overflow-y-auto">
          
          {/* Alerts Feed */}
          {activeTab === 'alerts' && (
            <div className="divide-y divide-white/5">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-mono">No notifications logged</div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className={`py-3.5 flex justify-between items-start gap-4 transition-colors ${notif.read ? 'opacity-60' : 'bg-white/[0.01]'}`}>
                    <div className="flex items-start gap-3">
                      {notif.type === 'warning' || notif.type === 'danger' ? (
                        <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0 mt-0.5">
                          <AlertTriangle className="w-4.5 h-4.5" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
                          <CheckCircle className="w-4.5 h-4.5" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-200 text-xs leading-normal">{notif.message}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(notif.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    {!notif.read && (
                      <button
                        onClick={() => handleMarkSingleRead(notif.id)}
                        className="px-2.5 py-1 bg-white/[0.02] border border-white/5 hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:text-emerald-400 rounded-lg text-[9px] font-semibold transition-all cursor-pointer font-mono"
                      >
                        Acknowledge
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Audit Logs Feed */}
          {activeTab === 'logs' && (
            <div className="divide-y divide-white/5">
              {logs.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-mono">No transaction entries registered</div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="py-3 flex justify-between items-center text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-500">
                        <Activity className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <span className="font-semibold text-slate-200 block leading-normal">{log.action}</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                          <User className="w-3 h-3 text-slate-600" />
                          <span>Actor: <strong>{log.actor_name}</strong> &bull; Entity: <strong>{log.entity_type} #{log.entity_id || 'System'}</strong></span>
                        </div>
                      </div>
                    </div>
                    
                    <span className="text-[10px] text-slate-600 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
