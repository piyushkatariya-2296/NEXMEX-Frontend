'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  ClipboardCheck, 
  Plus, 
  X, 
  AlertCircle,
  FolderOpen
} from 'lucide-react';
import api from '@/lib/api';
import { AuditCycle, AuditItem, User } from '@/lib/types';

export default function AssetAudits() {
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';
  const isManagerOrAdmin = ['asset_manager', 'admin'].includes(currentRole);

  const [cycles, setCycles] = useState<AuditCycle[]>([]);
  const [selectedCycle, setSelectedCycle] = useState<AuditCycle | null>(null);
  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);

  // Create Cycle State
  const [showAddForm, setShowAddForm] = useState(false);
  const [cycleName, setCycleName] = useState('');
  const [scopeType, setScopeType] = useState<'department' | 'location'>('department');
  const [scopeValue, setScopeValue] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedAuditors, setSelectedAuditors] = useState<number[]>([]);

  // Item note modal state
  const [editItem, setEditItem] = useState<AuditItem | null>(null);
  const [itemNotes, setItemNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const cRes = await api.get('/api/audits');
      setCycles(cRes.data);

      const empRes = await api.get('/api/org/employees');
      setEmployees(empRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [simulatedRole]);

  const loadAuditItems = async (cycleId: number) => {
    setLoadingItems(true);
    try {
      const res = await api.get(`/api/audits/${cycleId}/items`);
      setAuditItems(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleSelectCycle = (cycle: AuditCycle) => {
    setSelectedCycle(cycle);
    loadAuditItems(cycle.id);
  };

  const handleCreateAuditCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cycleName.trim() || !scopeValue.trim() || !startDate || !endDate) return;

    const formattedScope = scopeType === 'department' 
      ? `Department: ${scopeValue}` 
      : `Location: ${scopeValue}`;

    try {
      await api.post('/api/audits', {
        name: cycleName,
        scope_dept_or_location: formattedScope,
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate).toISOString(),
        auditor_ids: selectedAuditors
      });

      setCycleName('');
      setScopeValue('');
      setStartDate('');
      setEndDate('');
      setSelectedAuditors([]);
      setShowAddForm(false);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to create audit cycle');
    }
  };

  const handleUpdateItemVerification = async (assetId: number, verification: string, notes: string | null = null) => {
    if (!selectedCycle) return;
    try {
      await api.patch(`/api/audits/${selectedCycle.id}/items/${assetId}`, {
        verification,
        notes: notes || undefined
      });
      loadAuditItems(selectedCycle.id);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to update item verification status');
    }
  };

  const handleCloseAuditCycle = async () => {
    if (!selectedCycle) return;
    if (!confirm('Are you sure you want to CLOSE this audit cycle? Closing compiles missing assets to LOST and is irreversible.')) return;
    
    try {
      const res = await api.post(`/api/audits/${selectedCycle.id}/close`);
      setSelectedCycle(res.data);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to close audit cycle');
    }
  };

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Asset Audit Verification</h1>
          <p className="text-[10px] text-slate-500 font-mono">Conduct routine inventory checks and resolve discrepancies</p>
        </div>
        {isManagerOrAdmin && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-full px-4 py-2 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            Initiate Audit Cycle
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono">Querying audit cycles...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Active Cycles */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4 h-fit">
            <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-emerald-400" />
              Audit Cycles
            </h3>
            
            {cycles.length === 0 ? (
              <div className="py-8 text-center text-slate-500 font-mono">No audit cycles registered</div>
            ) : (
              <div className="space-y-2">
                {cycles.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleSelectCycle(c)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedCycle?.id === c.id 
                        ? 'bg-emerald-500/5 border-emerald-500/30 text-slate-200' 
                        : 'bg-white/[0.01] border-white/5 text-slate-400 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold block truncate max-w-[150px]">{c.name}</span>
                      <span className={`inline-flex px-1.5 py-0.2 rounded-full text-[8px] font-bold uppercase tracking-wider font-mono ${
                        c.status === 'Open' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500 border border-slate-700/50'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono block">Scope: {c.scope_dept_or_location}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right 2 Columns: Audit Items Checklist */}
          <div className="lg:col-span-2 space-y-6">
            {selectedCycle ? (
              <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
                
                {/* Selected Cycle info */}
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-200 font-display text-sm">{selectedCycle.name}</h3>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">Scope: {selectedCycle.scope_dept_or_location} &bull; Status: {selectedCycle.status}</span>
                  </div>
                  
                  {selectedCycle.status === 'Open' && isManagerOrAdmin && (
                    <button 
                      onClick={handleCloseAuditCycle}
                      className="px-3.5 py-1.5 bg-red-500 hover:bg-red-600 active:scale-95 text-slate-950 font-bold rounded-lg transition-all cursor-pointer"
                    >
                      Close Audit Cycle
                    </button>
                  )}
                </div>

                {selectedCycle.status === 'Open' && (
                  <div className="flex gap-2 p-3 bg-red-500/5 border border-red-500/10 rounded-xl text-slate-400 font-body">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[9px] leading-relaxed">
                      <strong>Irreversible Cascade Warning:</strong> Closing the cycle sets missing assets (marked <code>Missing</code> in audit items) to <code>Lost</code> status in the main catalog, and automatically creates high-priority repair tickets for <code>Damaged</code> items.
                    </p>
                  </div>
                )}

                {/* Audit checklist table */}
                {loadingItems ? (
                  <div className="py-12 text-center font-mono">Loading cycle checklist...</div>
                ) : auditItems.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 italic">No items populate this scope</div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[9px] text-slate-500 uppercase font-mono pb-2">
                        <th className="py-2 font-normal">Asset</th>
                        <th className="py-2 font-normal">Expected Loc</th>
                        <th className="py-2 font-normal">Checklist Status</th>
                        <th className="py-2 font-normal text-right">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-300">
                      {auditItems.map((item) => (
                        <tr key={item.asset_id} className="hover:bg-white/[0.01] transition-colors">
                          <td className="py-3">
                            <div>
                              <span className="font-mono font-bold text-slate-100 block">{item.asset_tag}</span>
                              <span className="text-[10px] text-slate-500">{item.asset_name}</span>
                            </div>
                          </td>
                          <td className="py-3 font-mono text-slate-400">{item.expected_location}</td>
                          <td className="py-3">
                            {selectedCycle.status === 'Closed' ? (
                              <span className={`inline-flex px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider font-mono ${
                                item.verification === 'Verified' ? 'bg-emerald-500/10 text-emerald-400' :
                                item.verification === 'Missing' ? 'bg-red-500/10 text-red-400' :
                                item.verification === 'Damaged' ? 'bg-orange-500/10 text-orange-400' :
                                'bg-slate-800 text-slate-500'
                              }`}>
                                {item.verification}
                              </span>
                            ) : (
                              // Interactive pill buttons
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleUpdateItemVerification(item.asset_id, 'Verified')}
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono transition-all border cursor-pointer ${
                                    item.verification === 'Verified' 
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                                      : 'bg-white/[0.01] border-white/5 hover:bg-emerald-500/5 hover:text-emerald-400 text-slate-500'
                                  }`}
                                >
                                  Verified
                                </button>
                                <button
                                  onClick={() => handleUpdateItemVerification(item.asset_id, 'Missing')}
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono transition-all border cursor-pointer ${
                                    item.verification === 'Missing' 
                                      ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                                      : 'bg-white/[0.01] border-white/5 hover:bg-red-500/5 hover:text-red-400 text-slate-500'
                                  }`}
                                >
                                  Missing
                                </button>
                                <button
                                  onClick={() => handleUpdateItemVerification(item.asset_id, 'Damaged')}
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono transition-all border cursor-pointer ${
                                    item.verification === 'Damaged' 
                                      ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' 
                                      : 'bg-white/[0.01] border-white/5 hover:bg-orange-500/5 hover:text-orange-400 text-slate-500'
                                  }`}
                                >
                                  Damaged
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            {selectedCycle.status === 'Open' ? (
                              <button 
                                onClick={() => {
                                  setEditItem(item);
                                  setItemNotes(item.notes || '');
                                }}
                                className="px-2 py-1 bg-white/[0.02] border border-white/5 hover:border-slate-500 rounded text-[10px] cursor-pointer"
                              >
                                Notes
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic max-w-[100px] truncate block">{item.notes || '-'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

              </div>
            ) : (
              <div className="h-full flex items-center justify-center p-20 border border-white/5 border-dashed rounded-2xl text-slate-500">
                Choose an Audit Cycle from the list on the left to complete verification checklists
              </div>
            )}
          </div>

        </div>
      )}

      {/* Slide Modal Initiate Audit Cycle Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                <ClipboardCheck className="w-4.5 h-4.5 text-emerald-400" />
                Initiate New Audit Cycle
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="w-7 h-7 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAuditCycle} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Audit Cycle Name</label>
                <input 
                  type="text" 
                  value={cycleName}
                  onChange={(e) => setCycleName(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                  placeholder="e.g. Q4 Operations hardware audit"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Scope Type</label>
                  <select 
                    value={scopeType}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setScopeType(e.target.value as 'department' | 'location')}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="department">Department</option>
                    <option value="location">Location</option>
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Scope Value</label>
                  <input 
                    type="text" 
                    value={scopeValue}
                    onChange={(e) => setScopeValue(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                    placeholder={scopeType === 'department' ? 'Research & Development' : 'HQ Floor 3'}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Start Date</label>
                  <input 
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">End Date</label>
                  <input 
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Assign Auditor</label>
                <select 
                  multiple
                  value={selectedAuditors.map(String)}
                  onChange={(e) => {
                    const options = Array.from(e.target.selectedOptions, option => Number(option.value));
                    setSelectedAuditors(options);
                  }}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none h-24"
                >
                  {employees.filter(e => ['admin', 'asset_manager', 'department_head'].includes(e.role)).map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                  ))}
                </select>
                <span className="text-[9px] text-slate-600 font-mono block mt-1">Ctrl/Cmd + click to select multiple assignees</span>
              </div>

              <button type="submit" className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer text-xs">
                Register Audit Cycle
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Item Notes Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display">Update Audit Notes</h3>
              <button 
                onClick={() => setEditItem(null)}
                className="w-7 h-7 bg-white/[0.02] border border-white/5 rounded-full flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-mono">Discrepancy / Inspection Details</label>
              <textarea 
                value={itemNotes}
                onChange={(e) => setItemNotes(e.target.value)}
                rows={3}
                placeholder="Write specific structural damage notes or verification logs..."
                className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
              />
            </div>
            
            <button 
              onClick={() => {
                handleUpdateItemVerification(editItem.asset_id, editItem.verification, itemNotes);
                setEditItem(null);
                setItemNotes('');
              }}
              className="w-full py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl shadow-lg cursor-pointer"
            >
              Update Notes
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
