'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Wrench, 
  Plus, 
  ArrowRight, 
  Check, 
  User, 
  X,
  AlertCircle
} from 'lucide-react';
import api from '@/lib/api';
import { MaintenanceRequest, Asset } from '@/lib/types';

export default function MaintenanceKanban() {
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';
  const isManagerOrAdmin = ['asset_manager', 'admin'].includes(currentRole);

  const [tickets, setTickets] = useState<MaintenanceRequest[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  // New ticket state
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<number | ''>('');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState('Medium');

  // Technician assignment modal
  const [assignTicketId, setAssignTicketId] = useState<number | null>(null);
  const [techName, setTechName] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const tRes = await api.get('/api/maintenance');
      setTickets(tRes.data);

      const aRes = await api.get('/api/assets');
      setAssets(aRes.data.filter((a: Asset) => a.status !== 'Retired'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [simulatedRole]);

  const handleRaiseTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset || !issue.trim()) return;

    try {
      await api.post('/api/maintenance', {
        asset_id: Number(selectedAsset),
        issue,
        priority
      });
      
      setSelectedAsset('');
      setIssue('');
      setPriority('Medium');
      setShowAddForm(false);

      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to raise ticket');
    }
  };

  const updateTicketStatus = async (ticketId: number, status: string, technician: string | null = null) => {
    try {
      await api.patch(`/api/maintenance/${ticketId}/status`, {
        status,
        technician
      });
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to update ticket');
    }
  };

  const handleAssignTechnicianSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTicketId || !techName.trim()) return;
    updateTicketStatus(assignTicketId, 'Technician Assigned', techName);
    setAssignTicketId(null);
    setTechName('');
  };

  // Columns layout order
  const columns = [
    { id: 'Pending', name: 'Pending' },
    { id: 'Approved', name: 'Approved' },
    { id: 'Technician Assigned', name: 'Technician Assigned' },
    { id: 'In Progress', name: 'In Progress' },
    { id: 'Resolved', name: 'Resolved' }
  ];

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Maintenance Workflow Kanban</h1>
          <p className="text-[10px] text-slate-500 font-mono">Manage repairs and hardware diagnostic lifecycles</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-full px-4 py-2 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5px]" />
          Raise Ticket
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono">Loading active workshop boards...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {columns.map((col) => {
            const colTickets = tickets.filter(t => t.status === col.id);
            return (
              <div key={col.id} className="bg-[#12151C] border border-white/5 rounded-2xl p-4 flex flex-col gap-3 min-w-[220px]">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="font-semibold text-slate-200 font-display">{col.name}</span>
                  <span className="font-mono text-[10px] text-slate-500 bg-white/[0.03] px-2 py-0.5 rounded-full">
                    {colTickets.length}
                  </span>
                </div>

                <div className="flex-grow flex flex-col gap-3 overflow-y-auto max-h-[60vh] min-h-[300px]">
                  {colTickets.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[10px] text-slate-600 italic text-center py-10">
                      No tickets
                    </div>
                  ) : (
                    colTickets.map((t) => {
                      const isHigh = t.priority === 'High';
                      return (
                        <div key={t.id} className="p-3 bg-white/[0.01] border border-white/5 hover:border-white/10 rounded-xl space-y-3 shadow-md flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-start">
                              <span className="font-mono font-bold text-slate-400 text-[10px]">{t.asset_tag}</span>
                              <span className={`inline-flex px-1 rounded text-[8px] font-bold uppercase tracking-wider font-mono ${
                                isHigh ? 'bg-red-500/10 text-red-400' : 'bg-slate-800 text-slate-400'
                              }`}>
                                {t.priority}
                              </span>
                            </div>
                            <span className="font-semibold text-slate-200 text-xs leading-normal block">{t.asset_name}</span>
                            <p className="text-[10px] text-slate-400 leading-relaxed">&ldquo;{t.issue}&rdquo;</p>
                            
                            {t.technician && (
                              <div className="flex items-center gap-1 text-[10px] text-slate-500 pt-1">
                                <User className="w-3.5 h-3.5 text-slate-600" />
                                <span>Tech: <strong>{t.technician}</strong></span>
                              </div>
                            )}
                          </div>

                          {/* Navigation / Transition actions */}
                          {isManagerOrAdmin && (
                            <div className="flex justify-between items-center pt-2 border-t border-white/5 mt-1">
                              {col.id === 'Pending' ? (
                                <>
                                  <button 
                                    onClick={() => updateTicketStatus(t.id, 'Rejected')}
                                    className="px-2 py-1 text-red-400 hover:bg-red-500/10 rounded font-bold"
                                  >
                                    Reject
                                  </button>
                                  <button 
                                    onClick={() => updateTicketStatus(t.id, 'Approved')}
                                    className="px-2 py-1 text-emerald-400 hover:bg-emerald-500/10 rounded font-bold"
                                  >
                                    Approve
                                  </button>
                                </>
                              ) : col.id === 'Approved' ? (
                                <button 
                                  onClick={() => setAssignTicketId(t.id)}
                                  className="w-full py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold rounded-lg"
                                >
                                  Assign Tech
                                </button>
                              ) : col.id === 'Technician Assigned' ? (
                                <button 
                                  onClick={() => updateTicketStatus(t.id, 'In Progress', t.technician)}
                                  className="w-full py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 font-bold rounded-lg flex items-center justify-center gap-1"
                                >
                                  Start Repair
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              ) : col.id === 'In Progress' ? (
                                <button 
                                  onClick={() => updateTicketStatus(t.id, 'Resolved', t.technician)}
                                  className="w-full py-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Resolve & Close
                                </button>
                              ) : (
                                <span className="text-[10px] text-slate-500 font-mono italic">Closed</span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Slide Modal Raise Ticket Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                <Wrench className="w-4.5 h-4.5 text-emerald-400" />
                Raise Fault Maintenance Ticket
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="w-7 h-7 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRaiseTicket} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Affected Asset</label>
                <select 
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                  required
                >
                  <option value="">Select asset</option>
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>{a.asset_tag} - {a.name} ({a.location})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Fault Priority</label>
                <select 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High (Immediate Diagnostic)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Issue Description / Fault Details</label>
                <textarea 
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  rows={3}
                  placeholder="Record screen glitches, physical fracture, charging problems..."
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                  required
                />
              </div>

              <div className="flex gap-2 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl text-slate-400">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-[9px] leading-relaxed">
                  <strong>Workflow Trigger:</strong> Submitting raises a ticket. Asset Manager approval freezes asset state to <code>Under Maintenance</code> automatically.
                </p>
              </div>

              <button type="submit" className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer text-xs">
                Submit Maintenance Ticket
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Assign Technician Modal */}
      {assignTicketId !== null && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display">Assign Support Technician</h3>
              <button 
                onClick={() => setAssignTicketId(null)}
                className="w-7 h-7 bg-white/[0.02] border border-white/5 rounded-full flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAssignTechnicianSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Technician Name / Partner Agency</label>
                <input 
                  type="text"
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  placeholder="e.g. Alex Tech Repair"
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                  required
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl shadow-lg cursor-pointer">
                Confirm Technician Assignment
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
