'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { Search, X, Laptop, User, Building, Wrench } from 'lucide-react';
import api from '@/lib/api';

interface SearchAsset { id: number; name: string; category_name: string; location: string; asset_tag: string; }
interface SearchEmployee { id: number; name: string; email: string; department_name: string; role: string; }
interface SearchDept { id: number; name: string; code: string; }
interface SearchMaint { id: number; issue: string; asset_name: string; asset_tag: string; status: string; }
interface SearchResults { assets: SearchAsset[]; employees: SearchEmployee[]; departments: SearchDept[]; maintenance: SearchMaint[]; }

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults>({ assets: [], employees: [], departments: [], maintenance: [] });
  const [loading, setLoading] = useState(false);
  
  const setActiveView = useAppStore((state) => state.setActiveView);
  const setGlobalSelectedAssetId = useAppStore((state) => state.setGlobalSelectedAssetId);
  const modalRef = useRef<HTMLDivElement>(null);

  // Toggle modal on Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults({ assets: [], employees: [], departments: [], maintenance: [] });
      return;
    }

    setLoading(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await api.get(`/api/search?q=${encodeURIComponent(query)}`);
        setResults(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const handleAssetSelect = (assetId: number) => {
    setGlobalSelectedAssetId(assetId);
    setActiveView('assets');
    setIsOpen(false);
    setQuery('');
  };

  const handleNavSelect = (viewName: string) => {
    setActiveView(viewName);
    setIsOpen(false);
    setQuery('');
  };

  if (!isOpen) return null;

  const hasResults = 
    results.assets.length > 0 || 
    results.employees.length > 0 || 
    results.departments.length > 0 || 
    results.maintenance.length > 0;

  return (
    <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-[100] flex justify-center p-4 pt-[15vh] font-body text-xs text-slate-400 animate-fadeIn">
      
      <div 
        ref={modalRef}
        className="w-full max-w-lg bg-[#12151C] border border-white/10 rounded-2xl shadow-2xl h-fit max-h-[60vh] overflow-hidden flex flex-col animate-scaleUp"
      >
        
        {/* Search header bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/5">
          <Search className="w-5 h-5 text-slate-500" />
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assets, tag codes, employees, departments, repairs..."
            className="flex-grow bg-transparent text-sm text-slate-200 focus:outline-none placeholder-slate-600"
            autoFocus
          />
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/5 rounded text-slate-500 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results body */}
        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="py-8 text-center text-slate-500 font-mono">Searching records...</div>
          ) : !query ? (
            <div className="py-8 text-center text-slate-600">
              Type keywords to query database records instantly.
            </div>
          ) : !hasResults ? (
            <div className="py-8 text-center text-slate-500 font-mono">
              No matching records found.
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* Assets Results */}
              {results.assets.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest font-mono">Assets</h4>
                  <div className="space-y-1">
                    {results.assets.map((a: SearchAsset) => (
                      <button
                        key={a.id}
                        onClick={() => handleAssetSelect(a.id)}
                        className="w-full flex items-center justify-between p-2 hover:bg-white/[0.02] active:bg-white/[0.04] rounded-xl text-left transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Laptop className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                          <div>
                            <span className="font-semibold text-slate-200 text-xs block">{a.name}</span>
                            <span className="text-[10px] text-slate-500">{a.category_name} &bull; {a.location}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono bg-white/[0.02] border border-white/5 px-2 py-0.5 rounded text-slate-500">{a.asset_tag}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Maintenance Results */}
              {results.maintenance.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest font-mono">Active Repairs</h4>
                  <div className="space-y-1">
                    {results.maintenance.map((m: SearchMaint) => (
                      <button
                        key={m.id}
                        onClick={() => handleNavSelect('maintenance')}
                        className="w-full flex items-center justify-between p-2 hover:bg-white/[0.02] rounded-xl text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Wrench className="w-4 h-4 text-amber-500" />
                          <div>
                            <span className="font-semibold text-slate-200 text-xs block max-w-[300px] truncate">{m.issue}</span>
                            <span className="text-[10px] text-slate-500">Asset: {m.asset_name} ({m.asset_tag})</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">{m.status}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Employees Results */}
              {results.employees.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest font-mono">Employees</h4>
                  <div className="space-y-1">
                    {results.employees.map((e: SearchEmployee) => (
                      <button
                        key={e.id}
                        onClick={() => handleNavSelect('org-setup')}
                        className="w-full flex items-center justify-between p-2 hover:bg-white/[0.02] rounded-xl text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-blue-400" />
                          <div>
                            <span className="font-semibold text-slate-200 text-xs block">{e.name}</span>
                            <span className="text-[10px] text-slate-500">{e.email} &bull; {e.department_name}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 capitalize">{e.role}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Departments Results */}
              {results.departments.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest font-mono">Departments</h4>
                  <div className="space-y-1">
                    {results.departments.map((d: SearchDept) => (
                      <button
                        key={d.id}
                        onClick={() => handleNavSelect('org-setup')}
                        className="w-full flex items-center justify-between p-2 hover:bg-white/[0.02] rounded-xl text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Building className="w-4 h-4 text-purple-400" />
                          <div>
                            <span className="font-semibold text-slate-200 text-xs block">{d.name}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400">{d.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 border-t border-white/5 bg-[#0B0D12]/40 flex justify-between items-center text-[9px] text-slate-600 font-mono select-none">
          <span>Search query is case-insensitive</span>
          <div className="flex gap-2">
            <span>Esc to close</span>
            <span>&bull;</span>
            <span>Enter to navigate</span>
          </div>
        </div>

      </div>

    </div>
  );
}
