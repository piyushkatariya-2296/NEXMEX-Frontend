'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Plus, 
  ArrowLeftRight, 
  User, 
  Building, 
  AlertTriangle,
  Check,
  X,
  FolderSync
} from 'lucide-react';
import api from '@/lib/api';
import { Allocation, TransferRequest, Asset } from '@/lib/types';

export default function AllocationTransfers() {
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';
  const isManagerOrAdmin = ['asset_manager', 'admin'].includes(currentRole);
  const isApprover = ['asset_manager', 'department_head', 'admin'].includes(currentRole);

  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [transfers, setTransfers] = useState<TransferRequest[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [employees, setEmployees] = useState<{ id: number; name: string; role: string }[]>([]);
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([]);

  // Allocation Form State
  const [allocAsset, setAllocAsset] = useState<number | ''>('');
  const [allocEmployee, setAllocEmployee] = useState<number | ''>('');
  const [allocDept, setAllocDept] = useState<number | ''>('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const [notes, setNotes] = useState('');

  // UI Double Allocation Block state
  const [blockedState, setBlockedState] = useState<{
    assetId: number;
    assetTag: string;
    assetName: string;
    holderName: string;
    targetEmployeeId: number;
  } | null>(null);
  const [transferReason, setTransferReason] = useState('');

  // Process return state
  const [returnAlloc, setReturnAlloc] = useState<Allocation | null>(null);
  const [returnNotes, setReturnNotes] = useState('');
  const [returnCondition, setReturnCondition] = useState('Good');

  const loadData = async () => {
    try {
      const allRes = await api.get('/api/allocations', { params: { status: 'Active' } });
      setAllocations(allRes.data);

      const transRes = await api.get('/api/allocations/transfers');
      setTransfers(transRes.data);

      // Fetch assets list for selection dropdown
      const assetsRes = await api.get('/api/assets');
      setAssets(assetsRes.data.filter((a: Asset) => a.status !== 'Retired'));

      const empRes = await api.get('/api/org/employees');
      setEmployees(empRes.data);

      const deptRes = await api.get('/api/org/departments');
      setDepartments(deptRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [simulatedRole]);

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocAsset) return;
    if (!allocEmployee && !allocDept) {
      alert('Please specify an Employee or Department assignee.');
      return;
    }

    setBlockedState(null); // Reset block warning

    try {
      await api.post('/api/allocations', {
        asset_id: Number(allocAsset),
        employee_id: allocEmployee ? Number(allocEmployee) : null,
        department_id: allocDept ? Number(allocDept) : null,
        expected_return_date: expectedReturn ? new Date(expectedReturn).toISOString() : null,
        condition_notes: notes || null
      });

      // Reset fields
      setAllocAsset('');
      setAllocEmployee('');
      setAllocDept('');
      setExpectedReturn('');
      setNotes('');
      
      loadData();
    } catch (err: unknown) {
      // Check for custom double allocation payload
      const e = err as { response?: { status?: number; data?: { detail?: { error_code?: string; asset_id?: number; holder_name?: string } | string } } };
      if (e.response?.status === 409 && typeof e.response?.data?.detail === 'object' && e.response?.data?.detail?.error_code === 'DOUBLE_ALLOCATION') {
        const errorDetail = e.response.data.detail;
        const matchingAsset = assets.find(a => a.id === errorDetail?.asset_id);
        
        setBlockedState({
          assetId: errorDetail?.asset_id || 0,
          assetTag: matchingAsset?.asset_tag || 'AF-xxxx',
          assetName: matchingAsset?.name || 'Asset',
          holderName: errorDetail?.holder_name || '',
          targetEmployeeId: Number(allocEmployee)
        });
      } else {
        alert(typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Allocation failed');
      }
    }
  };

  const handleCreateTransferRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockedState || !transferReason.trim()) return;

    try {
      await api.post('/api/allocations/transfers', {
        asset_id: blockedState.assetId,
        to_user_id: blockedState.targetEmployeeId,
        reason: transferReason
      });

      // Clear states
      setBlockedState(null);
      setTransferReason('');
      setAllocAsset('');
      setAllocEmployee('');
      
      loadData();
      alert('Custodian transfer request submitted successfully.');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to request transfer');
    }
  };

  const handleApproveTransfer = async (id: number, approve: boolean) => {
    try {
      await api.patch(`/api/allocations/transfers/${id}?approve=${approve}`);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to process request');
    }
  };

  const handleReturnAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnAlloc) return;
    try {
      await api.post(`/api/allocations/${returnAlloc.id}/return`, {
        condition_notes: returnNotes,
        condition: returnCondition
      });
      setReturnAlloc(null);
      setReturnNotes('');
      setReturnCondition('Good');
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Return failed');
    }
  };

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold font-display text-white tracking-tight">Deployment & Custody Transfers</h1>
        <p className="text-[10px] text-slate-500 font-mono">Allocate assets and manage custodian handovers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Register Form OR Double Allocation Block warning form */}
        <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg h-fit">
          
          {/* Double Allocation Alert Warning Form */}
          {blockedState ? (
            <div className="space-y-4 animate-scaleUp">
              <div className="flex gap-2.5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold font-display text-xs block">Double Allocation Blocked</span>
                  <p className="text-[10px] leading-relaxed mt-0.5">
                    Asset <strong>{blockedState.assetTag} ({blockedState.assetName})</strong> is currently held by <strong>{blockedState.holderName}</strong>. 
                  </p>
                </div>
              </div>

              {/* Custodian transfer form */}
              <form onSubmit={handleCreateTransferRequest} className="space-y-4 pt-1">
                <h4 className="font-bold text-slate-200 font-display flex items-center gap-1.5">
                  <FolderSync className="w-4 h-4 text-emerald-400" />
                  Custodian Transfer Request
                </h4>
                
                <div className="space-y-1 text-slate-400">
                  <div className="flex justify-between font-mono text-[10px] p-1.5 bg-[#0B0D12] rounded-lg">
                    <span>Target Asset:</span>
                    <span className="text-slate-200">{blockedState.assetTag}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px] p-1.5 bg-[#0B0D12] rounded-lg mt-1">
                    <span>Sender:</span>
                    <span className="text-slate-200">{blockedState.holderName}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px] p-1.5 bg-[#0B0D12] rounded-lg mt-1">
                    <span>Recipient ID:</span>
                    <span className="text-slate-200">
                      {employees.find(e => e.id === blockedState.targetEmployeeId)?.name || `Employee #${blockedState.targetEmployeeId}`}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Transfer Reason</label>
                  <textarea 
                    value={transferReason}
                    onChange={(e) => setTransferReason(e.target.value)}
                    rows={3}
                    placeholder="Enter business justification for transfer..."
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button 
                    type="submit" 
                    className="flex-grow py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Submit Transfer Request
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setBlockedState(null)}
                    className="px-3 bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 rounded-xl text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            // Standard Allocation Form
            <>
              <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                Allocate Physical Asset
              </h3>
              
              {isManagerOrAdmin ? (
                <form onSubmit={handleAllocate} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Asset to Deploy</label>
                    <select 
                      value={allocAsset}
                      onChange={(e) => setAllocAsset(e.target.value ? Number(e.target.value) : '')}
                      className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                      required
                    >
                      <option value="">Select asset</option>
                      {assets.map(a => (
                        <option key={a.id} value={a.id}>{a.asset_tag} - {a.name} ({a.status})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Assign to Employee</label>
                    <select 
                      value={allocEmployee}
                      onChange={(e) => {
                        setAllocEmployee(e.target.value ? Number(e.target.value) : '');
                        if (e.target.value) setAllocDept(''); // Mutually exclusive
                      }}
                      className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                    >
                      <option value="">Choose employee...</option>
                      {employees.map(e => (
                        <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                      ))}
                    </select>
                  </div>

                  <div className="text-center text-[10px] text-slate-600 font-mono">- OR -</div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Assign to Department</label>
                    <select 
                      value={allocDept}
                      onChange={(e) => {
                        setAllocDept(e.target.value ? Number(e.target.value) : '');
                        if (e.target.value) setAllocEmployee(''); // Mutually exclusive
                      }}
                      className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                    >
                      <option value="">Choose department...</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Expected Return Date</label>
                    <input 
                      type="date"
                      value={expectedReturn}
                      onChange={(e) => setExpectedReturn(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Condition / Allocation Notes</label>
                    <textarea 
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      placeholder="e.g. checked out excellent condition with charger"
                      className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    />
                  </div>

                  <button type="submit" className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer">
                    Confirm Allocation
                  </button>
                </form>
              ) : (
                <div className="p-4 border border-white/5 bg-white/[0.01] rounded-xl text-center text-slate-500">
                  Allocation forms are restricted to Asset Managers. Raise transfer requests below for active assets.
                </div>
              )}
            </>
          )}

        </div>

        {/* Right 2 Columns: Lists */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section A: Custodian Transfer Requests */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
            <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-indigo-400" />
              Active Custodian Handovers
            </h3>
            
            {transfers.length === 0 ? (
              <div className="py-8 text-center text-slate-500 font-mono border border-dashed border-white/5 rounded-xl">
                No active transfer requests pending
              </div>
            ) : (
              <div className="space-y-3">
                {transfers.map(tr => (
                  <div key={tr.id} className="p-4 rounded-xl bg-white/[0.01] border border-white/5 text-xs flex justify-between items-start">
                    <div className="space-y-2">
                      <div>
                        <span className="font-mono text-emerald-400 font-bold block">{tr.asset_tag}</span>
                        <p className="font-semibold text-slate-200 mt-0.5">{tr.asset_name}</p>
                      </div>
                      
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                        <span>From: <strong>{tr.from_user_name}</strong></span>
                        <span>&rarr;</span>
                        <span>To: <strong>{tr.to_user_name}</strong></span>
                      </div>

                      <p className="text-[10px] italic text-slate-400">&ldquo;{tr.reason}&rdquo;</p>
                    </div>

                    <div className="flex flex-col items-end justify-between h-full gap-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono ${
                        tr.status === 'Requested' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        tr.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {tr.status}
                      </span>
                      
                      {tr.status === 'Requested' && isApprover && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleApproveTransfer(tr.id, true)}
                            className="w-6.5 h-6.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 flex items-center justify-center cursor-pointer"
                            title="Approve Handover"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleApproveTransfer(tr.id, false)}
                            className="w-6.5 h-6.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 flex items-center justify-center cursor-pointer"
                            title="Reject Handover"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section B: Active Allocations */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg overflow-x-auto">
            <h3 className="font-bold text-slate-200 font-display mb-4">Active Deployments</h3>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase font-mono pb-2">
                  <th className="py-2 font-normal">Asset</th>
                  <th className="py-2 font-normal">Assignee</th>
                  <th className="py-2 font-normal">Deployed</th>
                  <th className="py-2 font-normal">Expected Return</th>
                  <th className="py-2 font-normal text-right">Process</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {allocations.map((al) => (
                  <tr key={al.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-3">
                      <div>
                        <span className="font-mono font-bold text-slate-100 block">{al.asset_tag}</span>
                        <span className="text-[10px] text-slate-500">{al.asset_name}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      {al.employee_name ? (
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span>{al.employee_name}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5 text-slate-500" />
                          <span>{al.department_name}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 font-mono text-slate-400">{new Date(al.allocated_at).toLocaleDateString()}</td>
                    <td className="py-3 font-mono text-slate-400">
                      {al.expected_return_date ? (
                        <span className={new Date(al.expected_return_date) < new Date() ? 'text-red-400 font-bold' : ''}>
                          {new Date(al.expected_return_date).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-slate-600 italic">Open-ended</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {isManagerOrAdmin && (
                        <button 
                          onClick={() => setReturnAlloc(al)}
                          className="px-2.5 py-1 bg-white/[0.03] border border-white/5 hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:text-emerald-400 rounded-lg text-[10px] font-semibold transition-all cursor-pointer"
                        >
                          Check In
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

      </div>

      {/* Return Asset Dialog Modal */}
      {returnAlloc && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                <Check className="w-4.5 h-4.5 text-emerald-400" />
                Process Return Check-In
              </h3>
              <button 
                onClick={() => setReturnAlloc(null)}
                className="w-7 h-7 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-400">
              Check in asset <strong>{returnAlloc.asset_tag} ({returnAlloc.asset_name})</strong> currently assigned to <strong>{returnAlloc.employee_name || returnAlloc.department_name}</strong>.
            </div>

            <form onSubmit={handleReturnAsset} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Returned Asset Condition</label>
                <select 
                  value={returnCondition}
                  onChange={(e) => setReturnCondition(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor (Auto-flag Repair)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Return Condition / Discrepancy Notes</label>
                <textarea 
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  rows={3}
                  placeholder="Record packaging conditions, physical defects or missing components..."
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer">
                Confirm Return & Check In
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
