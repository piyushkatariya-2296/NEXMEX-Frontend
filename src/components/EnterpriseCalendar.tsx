'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Calendar, Clock, Wrench, ClipboardCheck, Sparkles, Filter, Search } from 'lucide-react';
import api from '@/lib/api';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'booking' | 'maintenance' | 'audit' | 'holiday';
  details: string;
  meta: string;
}

interface BookingItem { id: number; resource_name?: string; user_name?: string; start_time: string; end_time: string; status: string; resource_location?: string; }
interface MaintenanceItem { id: number; asset_name: string; issue: string; priority: string; status: string; technician?: string; created_at?: string; }
interface AuditItem { id: number; name: string; start_date: string; end_date: string; scope_dept_or_location: string; status: string; }

export default function EnterpriseCalendar() {
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter states
  const [filterType, setFilterType] = useState<string>('all');
  const [currentView, setCurrentView] = useState<'month' | 'agenda'>('agenda');

  const loadData = async () => {
    setLoading(true);
    try {
      const [bRes, mRes, aRes] = await Promise.all([
        api.get('/api/bookings'),
        api.get('/api/maintenance'),
        api.get('/api/audits')
      ]);

      const compiled: CalendarEvent[] = [];

      // 1. Map Bookings
      bRes.data.forEach((b: BookingItem) => {
        compiled.push({
          id: `booking-${b.id}`,
          title: `Reservation: ${b.resource_name || 'Meeting Room'}`,
          start: new Date(b.start_time),
          end: new Date(b.end_time),
          type: 'booking',
          details: `Reserved by user ${b.user_name || 'Staff'}. Status: ${b.status}`,
          meta: `Location: ${b.resource_location || 'General'}`
        });
      });

      // 2. Map Maintenance
      mRes.data.forEach((m: MaintenanceItem) => {
        if (m.status !== 'Resolved') {
          compiled.push({
            id: `maint-${m.id}`,
            title: `Repair: ${m.asset_name}`,
            start: new Date(m.created_at || new Date()),
            end: new Date(new Date(m.created_at || new Date()).getTime() + 4 * 3600000), // Est 4 hours
            type: 'maintenance',
            details: `Issue: ${m.issue}. Priority: ${m.priority}. Status: ${m.status}`,
            meta: `Technician: ${m.technician || 'Pending Assignment'}`
          });
        }
      });

      // 3. Map Audits
      aRes.data.forEach((a: AuditItem) => {
        compiled.push({
          id: `audit-${a.id}`,
          title: `Audit: ${a.name}`,
          start: new Date(a.start_date),
          end: new Date(a.end_date),
          type: 'audit',
          details: `Verification checklist: ${a.scope_dept_or_location}. Status: ${a.status}`,
          meta: `Cycle Type: ${a.status}`
        });
      });

      // 4. Static Holidays
      compiled.push({
        id: 'holiday-1',
        title: 'System Maintenance Window (Holiday)',
        start: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2, 9, 0),
        end: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2, 17, 0),
        type: 'holiday',
        details: 'Bi-annual datacenter upgrades. System offline hours.',
        meta: 'Global headquarters'
      });

      // Sort chronological
      compiled.sort((a, b) => a.start.getTime() - b.start.getTime());
      setEvents(compiled);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [simulatedRole]);

  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.details.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || e.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Unified Enterprise Calendar</h1>
          <p className="text-[10px] text-slate-500 font-mono">Consolidated schedules for allocations, bookings, maintenance, and audit cycles</p>
        </div>
        
        {/* Toggle View buttons */}
        <div className="flex bg-[#12151C] border border-white/5 rounded-full p-1 h-9 select-none">
          <button 
            onClick={() => setCurrentView('agenda')}
            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
              currentView === 'agenda' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Agenda List
          </button>
          <button 
            onClick={() => setCurrentView('month')}
            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
              currentView === 'month' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Month Grid
          </button>
        </div>
      </div>

      {/* Toolbar / Filters */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-[#12151C] border border-white/5 rounded-2xl p-4 shadow-md">
        
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events title or description..."
            className="w-full bg-[#0B0D12] border border-white/5 rounded-xl pl-9 pr-4 py-2 text-slate-200 focus:outline-none"
          />
        </div>

        {/* Filters checklist */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1.5 md:pb-0">
          <span className="flex items-center gap-1 text-[10px] text-slate-500 font-mono flex-shrink-0">
            <Filter className="w-3.5 h-3.5" />
            Filters:
          </span>
          <div className="flex gap-1.5">
            {['all', 'booking', 'maintenance', 'audit', 'holiday'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2.5 py-1 rounded-lg text-[9px] font-mono border capitalize transition-all cursor-pointer ${
                  filterType === type 
                    ? type === 'booking' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                      type === 'maintenance' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                      type === 'audit' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' :
                      type === 'holiday' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                      'bg-slate-800 text-slate-200 border-slate-700'
                    : 'bg-white/[0.01] border-white/5 text-slate-500 hover:text-slate-300'
                }`}
              >
                {type === 'all' ? 'All Events' : type}
              </button>
            ))}
          </div>
        </div>

      </div>

      {loading ? (
        <div className="py-20 text-center font-mono">Syncing agenda events...</div>
      ) : currentView === 'agenda' ? (
        
        // Agenda view
        <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4 max-h-[60vh] overflow-y-auto">
          {filteredEvents.length === 0 ? (
            <div className="py-12 text-center text-slate-500 italic">No scheduled events match applied filters</div>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map((e) => {
                const isBooking = e.type === 'booking';
                const isMaint = e.type === 'maintenance';
                const isAudit = e.type === 'audit';

                return (
                  <div key={e.id} className="p-4 bg-white/[0.01] border border-white/5 hover:border-white/10 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all">
                    
                    <div className="flex items-start gap-4">
                      
                      {/* Icon */}
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                        isBooking ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        isMaint ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        isAudit ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {isBooking ? <Calendar className="w-5 h-5" /> :
                         isMaint ? <Wrench className="w-5 h-5" /> :
                         isAudit ? <ClipboardCheck className="w-5 h-5" /> :
                         <Sparkles className="w-5 h-5" />}
                      </div>

                      <div className="space-y-0.5">
                        <span className="font-semibold text-slate-200 text-xs block">{e.title}</span>
                        <p className="text-[10px] text-slate-500 leading-normal">{e.details}</p>
                        <span className="text-[9px] text-slate-600 font-mono block mt-1">{e.meta}</span>
                      </div>

                    </div>

                    {/* Time details */}
                    <div className="flex flex-col items-end text-right font-mono flex-shrink-0">
                      <span className="text-slate-300 font-bold text-xs">{e.start.toLocaleDateString()}</span>
                      <div className="flex items-center gap-1 text-[9px] text-slate-500 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{e.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {e.end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      ) : (
        
        // Month grid view (Mock simplified clean calendar grid representing current month days)
        <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-slate-500 font-mono uppercase pb-2 border-b border-white/5">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-2 min-h-[350px]">
            {Array.from({ length: 35 }).map((_, idx) => {
              const dayNum = (idx % 31) + 1;
              const dateKey = new Date();
              dateKey.setDate(dayNum);
              
              // Filter events happening on this specific calendar day
              const dayEvents = filteredEvents.filter(e => e.start.getDate() === dayNum && e.start.getMonth() === new Date().getMonth());

              return (
                <div key={idx} className="bg-white/[0.01] border border-white/5 hover:bg-white/[0.02] rounded-xl p-2 flex flex-col justify-between min-h-[60px] transition-colors relative">
                  <span className="font-mono text-[10px] text-slate-500 font-bold block">{dayNum}</span>
                  
                  {dayEvents.length > 0 && (
                    <div className="space-y-1 mt-1.5 max-h-[40px] overflow-hidden">
                      {dayEvents.map(de => (
                        <div 
                          key={de.id} 
                          title={de.title}
                          className={`px-1.5 py-0.2 rounded text-[7px] font-semibold truncate select-none border font-mono ${
                            de.type === 'booking' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            de.type === 'maintenance' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            de.type === 'audit' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}
                        >
                          {de.title.split(':')[1] || de.title}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      )}

    </div>
  );
}
