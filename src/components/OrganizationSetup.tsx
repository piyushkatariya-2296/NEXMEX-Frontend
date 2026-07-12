'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { ShieldAlert, Plus } from 'lucide-react';
import api from '@/lib/api';

interface Department {
  id: number;
  name: string;
  head_user_id: number | null;
  head_name: string | null;
  parent_department_id: number | null;
  parent_name: string | null;
}

interface CustomField {
  name: string;
  type: string;
  required: boolean;
}

interface Category {
  id: number;
  name: string;
  custom_fields: CustomField[];
}

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function OrganizationSetup() {
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';

  const [activeTab, setActiveTab] = useState<'departments' | 'categories' | 'employees'>('departments');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptHead, setNewDeptHead] = useState<number | null>(null);
  const [newDeptParent, setNewDeptParent] = useState<number | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<'text' | 'number' | 'boolean'>('text');
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const dRes = await api.get('/api/org/departments');
      setDepartments(dRes.data);
      
      const cRes = await api.get('/api/org/categories');
      setCategories(cRes.data);

      const eRes = await api.get('/api/org/employees');
      setEmployees(eRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentRole === 'admin') {
      loadData();
    }
  }, [currentRole]);

  // Guard check
  if (currentRole !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center font-body">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4 animate-pulse">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-200 font-display">Access Restricted</h2>
        <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
          Organization Configuration modules are restricted to System Administrators. Use simulated role picker above to switch roles.
        </p>
      </div>
    );
  }

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    try {
      await api.post('/api/org/departments', {
        name: newDeptName,
        head_user_id: newDeptHead,
        parent_department_id: newDeptParent
      });
      setNewDeptName('');
      setNewDeptHead(null);
      setNewDeptParent(null);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to create department');
    }
  };

  const handleAddField = () => {
    if (!newFieldName.trim()) return;
    setCustomFields([...customFields, {
      name: newFieldName.trim(),
      type: newFieldType,
      required: newFieldRequired
    }]);
    setNewFieldName('');
    setNewFieldType('text');
    setNewFieldRequired(false);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.post('/api/org/categories', {
        name: newCatName,
        custom_fields: customFields
      });
      setNewCatName('');
      setCustomFields([]);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to create category');
    }
  };

  const handlePromoteRole = async (empId: number, role: string) => {
    try {
      await api.patch(`/api/auth/promote?target_user_id=${empId}&new_role=${role}`);
      loadData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to change role');
    }
  };

  return (
    <div className="space-y-6 font-body text-xs text-slate-400">
      
      {/* View Header */}
      <div>
        <h1 className="text-xl font-bold font-display text-white tracking-tight">Organization Setup</h1>
        <p className="text-[10px] text-slate-500 font-mono">Departments &bull; Categories &bull; Employee Roles</p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/5 gap-4">
        {(['departments', 'categories', 'employees'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2.5 px-1 capitalize text-xs font-semibold cursor-pointer border-b-2 transition-all ${
              activeTab === tab 
                ? 'border-emerald-500 text-slate-200' 
                : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab === 'employees' ? 'Employee Directory' : tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono">Loading data configurations...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Tab 1: Departments */}
          {activeTab === 'departments' && (
            <>
              {/* Left Form: Create Dept */}
              <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg">
                <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-400" />
                  Add Department
                </h3>
                <form onSubmit={handleAddDept} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Department Name</label>
                    <input 
                      type="text" 
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                      placeholder="e.g. engineering"
                      required
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Department Head</label>
                    <select 
                      value={newDeptHead || ''}
                      onChange={(e) => setNewDeptHead(e.target.value ? Number(e.target.value) : null)}
                      className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    >
                      <option value="">No head assigned</option>
                      {employees.map(e => (
                        <option key={e.id} value={e.id}>{e.name} ({e.email})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Parent Department</label>
                    <select 
                      value={newDeptParent || ''}
                      onChange={(e) => setNewDeptParent(e.target.value ? Number(e.target.value) : null)}
                      className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                    >
                      <option value="">No parent department</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer">
                    Register Department
                  </button>
                </form>
              </div>

              {/* Right List: Departments Grid */}
              <div className="lg:col-span-2 bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg overflow-x-auto">
                <h3 className="font-bold text-slate-200 font-display mb-4">Active Departments</h3>
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase font-mono pb-2">
                      <th className="py-2 font-normal">ID</th>
                      <th className="py-2 font-normal">Name</th>
                      <th className="py-2 font-normal">Department Head</th>
                      <th className="py-2 font-normal">Parent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                    {departments.map((dept) => (
                      <tr key={dept.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-3 font-mono text-slate-500">#{dept.id}</td>
                        <td className="py-3 font-semibold text-slate-100">{dept.name}</td>
                        <td className="py-3">{dept.head_name || <span className="text-slate-600 italic">None</span>}</td>
                        <td className="py-3 font-mono">{dept.parent_name || <span className="text-slate-600 italic">-</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Tab 2: Categories */}
          {activeTab === 'categories' && (
            <>
              {/* Left Form: Create Category */}
              <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg">
                <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-400" />
                  Create Category
                </h3>
                <form onSubmit={handleAddCategory} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono">Category Name</label>
                    <input 
                      type="text" 
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                      placeholder="e.g. Laptops, Vehicles"
                      required
                    />
                  </div>

                  {/* Add fields parameters builder */}
                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-slate-300 block font-display">Schema Parameters</span>
                    
                    <div className="space-y-2">
                      <input 
                        type="text"
                        value={newFieldName}
                        onChange={(e) => setNewFieldName(e.target.value)}
                        placeholder="Attribute Name (e.g. RAM, RAM Model)"
                        className="w-full bg-[#0B0D12] border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
                      />
                      
                      <div className="flex gap-2">
                        <select 
                          value={newFieldType}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewFieldType(e.target.value as 'text' | 'number' | 'boolean')}
                          className="flex-grow bg-[#0B0D12] border border-white/5 rounded-lg px-2 py-1.5 text-xs text-slate-300"
                        >
                          <option value="text">Text</option>
                          <option value="number">Number</option>
                          <option value="boolean">Boolean</option>
                        </select>
                        
                        <label className="inline-flex items-center gap-1.5 text-[10px] text-slate-400 font-mono cursor-pointer select-none">
                          <input 
                            type="checkbox" 
                            checked={newFieldRequired}
                            onChange={(e) => setNewFieldRequired(e.target.checked)}
                            className="accent-emerald-500" 
                          />
                          Required
                        </label>

                        <button 
                          type="button"
                          onClick={handleAddField}
                          className="px-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Render fields list */}
                    {customFields.length > 0 && (
                      <div className="pt-2 border-t border-white/5 space-y-1.5 max-h-32 overflow-y-auto">
                        {customFields.map((f, i) => (
                          <div key={i} className="flex justify-between items-center text-[10px] font-mono p-1.5 bg-[#0B0D12] rounded-lg">
                            <span className="text-slate-300">{f.name} ({f.type})</span>
                            <span className="text-[9px] uppercase tracking-wider font-semibold text-emerald-500">{f.required ? 'Req' : 'Opt'}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button type="submit" className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer">
                    Register Category
                  </button>
                </form>
              </div>

              {/* Right List: Categories Grid */}
              <div className="lg:col-span-2 bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
                <h3 className="font-bold text-slate-200 font-display">Registered Categories</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {categories.map(cat => (
                    <div key={cat.id} className="p-4 rounded-xl bg-white/[0.01] border border-white/5 space-y-2">
                      <span className="font-semibold text-slate-100 font-display text-sm">{cat.name}</span>
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-500 block font-mono">Custom Schema:</span>
                        {cat.custom_fields.length === 0 ? (
                          <span className="text-[10px] text-slate-600 italic">No custom attributes defined</span>
                        ) : (
                          cat.custom_fields.map((f: CustomField, i: number) => (
                            <div key={i} className="flex justify-between items-center text-[10px] font-mono">
                              <span className="text-slate-400">{f.name} ({f.type})</span>
                              <span className="text-slate-600">{f.required ? 'required' : 'optional'}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Tab 3: Employees */}
          {activeTab === 'employees' && (
            <div className="lg:col-span-3 bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg overflow-x-auto">
              <h3 className="font-bold text-slate-200 font-display mb-4">Enterprise User Directory</h3>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase font-mono pb-2">
                    <th className="py-2 font-normal">Employee</th>
                    <th className="py-2 font-normal">Corporate Email</th>
                    <th className="py-2 font-normal">Active Role</th>
                    <th className="py-2 font-normal">Promote Access Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400 font-mono">
                            {emp.name.split(' ').map(n=>n[0]).join('').toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-100">{emp.name}</span>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-slate-400">{emp.email}</td>
                      <td className="py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold font-mono ${
                          emp.role === 'admin' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          emp.role === 'asset_manager' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          emp.role === 'department_head' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-slate-800 text-slate-400 border border-slate-700/50'
                        }`}>
                          {emp.role}
                        </span>
                      </td>
                      <td className="py-3">
                        {emp.id === currentUser?.id ? (
                          <span className="text-[10px] text-slate-600 italic">Self (Cannot demote self)</span>
                        ) : (
                          <select
                            value={emp.role}
                            onChange={(e) => handlePromoteRole(emp.id, e.target.value)}
                            className="bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none cursor-pointer"
                          >
                            <option value="employee">Employee</option>
                            <option value="department_head">Department Head</option>
                            <option value="asset_manager">Asset Manager</option>
                            <option value="admin">Administrator</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
