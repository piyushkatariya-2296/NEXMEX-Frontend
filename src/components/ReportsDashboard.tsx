'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { FileSpreadsheet } from 'lucide-react';
import api from '@/lib/api';

export default function ReportsDashboard() {
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const [utilizationData, setUtilizationData] = useState<Record<string, unknown>[]>([]);
  const [maintenanceData, setMaintenanceData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const uRes = await api.get('/api/reports/utilization');
      setUtilizationData(uRes.data);

      const mRes = await api.get('/api/reports/maintenance-frequency');
      setMaintenanceData(mRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [simulatedRole]);

  const handleExportCSV = () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    // Redirect to export url with auth query or download directly
    window.open(`http://localhost:8000/api/reports/export?token=${token}`, '_blank');
  };

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Analytics & Report Center</h1>
          <p className="text-[10px] text-slate-500 font-mono">Real-time charts, metrics, and data exports</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 hover:text-white rounded-full px-4 py-2 transition-all cursor-pointer font-bold"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          Export Assets CSV
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono animate-pulse">Aggregating statistical models...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: Department allocations utilization */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Deployment Volume</span>
              <h3 className="text-sm font-bold text-slate-200 font-display mt-0.5">Allocations by Department</h3>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={utilizationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="department" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#12151C', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                    itemStyle={{ color: '#10B981', fontSize: '10px' }}
                  />
                  <Bar dataKey="allocations" fill="#10B981" radius={[4, 4, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Maintenance tickets by priority */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Repair Incident Frequency</span>
              <h3 className="text-sm font-bold text-slate-200 font-display mt-0.5">Tickets by Priority</h3>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={maintenanceData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="priority"
                  >
                    {maintenanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#12151C', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '10px', color: '#fff' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-[10px] text-slate-400 font-mono capitalize">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Analytics listings: Idle vs high-repair list */}
          <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4 lg:col-span-2">
            <h3 className="font-bold text-slate-200 font-display">System Integrity Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Asset Health</span>
                <span className="text-2xl font-bold font-display text-emerald-400 font-mono">98.2%</span>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Units in active available or allocated states.
                </p>
              </div>

              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Avg Repair Time</span>
                <span className="text-2xl font-bold font-display text-blue-400 font-mono">1.8d</span>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Mean duration from ticket approval to resolution.
                </p>
              </div>

              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Audit Adherence</span>
                <span className="text-2xl font-bold font-display text-amber-400 font-mono">100%</span>
                <p className="text-[10px] text-slate-500 leading-normal">
                  All quarters successfully reconciled and locked.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
