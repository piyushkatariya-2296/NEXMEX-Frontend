'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  AlertCircle, 
  Plus, 
  X,
  Sparkles
} from 'lucide-react';
import api from '@/lib/api';
import { Booking, Asset } from '@/lib/types';

export default function ResourceBooking() {
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';

  const [resources, setResources] = useState<Asset[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // New Booking State
  const [selectedResource, setSelectedResource] = useState<number | ''>('');
  const [bookDate, setBookDate] = useState('');
  const [bookStart, setBookStart] = useState('');
  const [bookEnd, setBookEnd] = useState('');
  
  // Conflict warning block
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const assetsRes = await api.get('/api/assets', { params: { is_bookable: true } });
      setResources(assetsRes.data);

      const bookRes = await api.get('/api/bookings');
      setBookings(bookRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [simulatedRole]);

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResource || !bookDate || !bookStart || !bookEnd) return;

    setConflictWarning(null);

    // Construct ISODatetime objects
    const start_time = new Date(`${bookDate}T${bookStart}:00`).toISOString();
    const end_time = new Date(`${bookDate}T${bookEnd}:00`).toISOString();

    if (new Date(start_time) >= new Date(end_time)) {
      alert('Start time must be before end time.');
      return;
    }

    try {
      await api.post('/api/bookings', {
        resource_id: Number(selectedResource),
        start_time,
        end_time
      });

      // Clear fields
      setSelectedResource('');
      setBookDate('');
      setBookStart('');
      setBookEnd('');
      setShowAddForm(false);
      
      loadData();
    } catch (err: unknown) {
      // Overlap warning
      const e = err as { response?: { data?: { detail?: string } } };
      setConflictWarning(e.response?.data?.detail || 'Booking overlap check failed.');
    }
  };

  const handleCancelBooking = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.patch(`/api/bookings/${id}/cancel`);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to cancel booking');
    }
  };

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Resource Booking & Reservations</h1>
          <p className="text-[10px] text-slate-500 font-mono">Reserve conference rooms, vehicles, and equipment</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-full px-4 py-2 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5px]" />
          Book Resource
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono">Querying reservation ledgers...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: List Bookable Resources */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4 h-fit">
            <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Shared Resources
            </h3>
            <div className="space-y-3">
              {resources.map(res => (
                <div key={res.id} className="p-3.5 bg-white/[0.01] border border-white/5 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="font-semibold text-slate-100 block text-xs">{res.name}</span>
                    <span className="font-mono font-bold text-[10px] text-emerald-400">{res.asset_tag}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{res.location}</span>
                  </div>
                  <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider font-mono ${
                    res.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {res.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right 2 Columns: Bookings Schedule */}
          <div className="lg:col-span-2 bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
            <h3 className="font-bold text-slate-200 font-display">Active Reservations</h3>
            
            {bookings.length === 0 ? (
              <div className="py-12 text-center text-slate-500 font-mono border border-dashed border-white/5 rounded-xl">
                No active bookings recorded on schedule.
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map(bk => {
                  const isOwner = bk.booked_by === currentUser?.id;
                  const canCancel = isOwner || ['asset_manager', 'admin'].includes(currentRole);
                  return (
                    <div key={bk.id} className="p-4 rounded-xl bg-white/[0.01] border border-white/5 text-xs flex justify-between items-center">
                      <div className="space-y-2">
                        <div>
                          <span className="font-mono text-emerald-400 font-bold block">{bk.resource_tag}</span>
                          <span className="font-semibold text-slate-100 text-xs mt-0.5 block">{bk.resource_name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(bk.start_time).toLocaleString()}</span>
                          <span>&rarr;</span>
                          <span>{new Date(bk.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono block">Reserved by: {bk.booked_by_name}</span>
                      </div>

                      <div className="flex flex-col items-end gap-3 justify-between">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono ${
                          bk.status === 'Cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          bk.status === 'Completed' ? 'bg-slate-800 text-slate-500 border border-slate-700/50' :
                          'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {bk.status}
                        </span>

                        {bk.status === 'Upcoming' && canCancel && (
                          <button 
                            onClick={() => handleCancelBooking(bk.id)}
                            className="px-2 py-1 bg-red-950/20 border border-red-500/20 hover:bg-red-500/10 text-red-400 rounded-lg text-[9px] font-semibold transition-colors cursor-pointer"
                          >
                            Cancel Slot
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* New Booking Dialog Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-emerald-400" />
                Reserve Shared Resource
              </h3>
              <button 
                onClick={() => {
                  setShowAddForm(false);
                  setConflictWarning(null);
                }}
                className="w-7 h-7 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Overlap Conflict warning box */}
            {conflictWarning && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex gap-2">
                <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Schedule Conflict Detected</span>
                  <p className="text-[10px] mt-0.5 leading-relaxed">{conflictWarning}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleCreateBooking} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Resource to Reserve</label>
                <select 
                  value={selectedResource}
                  onChange={(e) => setSelectedResource(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                  required
                >
                  <option value="">Select resource</option>
                  {resources.map(res => (
                    <option key={res.id} value={res.id}>{res.asset_tag} - {res.name} ({res.location})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Reservation Date</label>
                <input 
                  type="date"
                  value={bookDate}
                  onChange={(e) => setBookDate(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Start Time</label>
                  <input 
                    type="time"
                    value={bookStart}
                    onChange={(e) => setBookStart(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">End Time</label>
                  <input 
                    type="time"
                    value={bookEnd}
                    onChange={(e) => setBookEnd(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl text-slate-400">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-[9px] leading-relaxed">
                  <strong>Conflict Safeguards:</strong> Overlap validation blocks partial intersects. Back-to-back adjacent slots (e.g. 10:00-11:00 and 11:00-12:00) are fully accepted.
                </p>
              </div>

              <button type="submit" className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer text-xs">
                Check and Book Slot
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
