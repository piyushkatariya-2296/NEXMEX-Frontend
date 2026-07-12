'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  ChevronRight, 
  X, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import api from '@/lib/api';
import { Asset, AssetCategory } from '@/lib/types';
import AssetProfileTabs from './AssetProfileTabs';

export default function AssetDirectory() {
  const currentUser = useAppStore((state) => state.currentUser);
  const simulatedRole = useAppStore((state) => state.simulatedRole);

  const currentRole = simulatedRole || currentUser?.role || 'employee';
  const isManagerOrAdmin = ['asset_manager', 'admin'].includes(currentRole);

  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  // Register Asset State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetCat, setNewAssetCat] = useState<number | ''>('');
  const [newAssetSerial, setNewAssetSerial] = useState('');
  const [newAssetCost, setNewAssetCost] = useState(0);
  const [newAssetCondition, setNewAssetCondition] = useState('Good');
  const [newAssetLocation, setNewAssetLocation] = useState('');
  const [newAssetBookable, setNewAssetBookable] = useState(false);
  const [newAssetPhoto, setNewAssetPhoto] = useState('');

  // Drawer detail state
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [assetHistory, setAssetHistory] = useState<{ allocations: Record<string, unknown>[]; maintenance: Record<string, unknown>[] }>({
    allocations: [],
    maintenance: []
  });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Deep linking for global search
  const globalSelectedAssetId = useAppStore((state) => state.globalSelectedAssetId);
  const setGlobalSelectedAssetId = useAppStore((state) => state.setGlobalSelectedAssetId);

  useEffect(() => {
    if (globalSelectedAssetId) {
      const found = assets.find(a => a.id === globalSelectedAssetId);
      if (found) {
        setSelectedAsset(found);
        setGlobalSelectedAssetId(null);
      } else {
        api.get(`/api/assets/${globalSelectedAssetId}/profile`)
          .then(res => {
            setSelectedAsset(res.data.asset);
            setGlobalSelectedAssetId(null);
          })
          .catch(err => console.error(err));
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalSelectedAssetId, assets]);

  // Bulk selection states
  const [selectedAssetIds, setSelectedAssetIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkLocation, setBulkLocation] = useState('');
  const [bulkCondition, setBulkCondition] = useState('');
  const [updatingBulk, setUpdatingBulk] = useState(false);

  const toggleSelectAsset = (id: number) => {
    setSelectedAssetIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedAssetIds.length === assets.length) {
      setSelectedAssetIds([]);
    } else {
      setSelectedAssetIds(assets.map(a => a.id));
    }
  };

  const handleBulkUpdate = async () => {
    if (selectedAssetIds.length === 0) return;
    setUpdatingBulk(true);
    try {
      await api.post('/api/assets/bulk', {
        asset_ids: selectedAssetIds,
        status: bulkStatus || undefined,
        location: bulkLocation || undefined,
        condition: bulkCondition || undefined
      });
      setSelectedAssetIds([]);
      setBulkStatus('');
      setBulkLocation('');
      setBulkCondition('');
      loadAssets();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingBulk(false);
    }
  };

  const handleBulkPrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    let content = '<html><head><title>Bulk Asset Labels</title><style>';
    content += 'body { font-family: sans-serif; display: flex; flex-wrap: wrap; gap: 20px; padding: 20px; }';
    content += '.label-card { border: 2px solid #000; padding: 15px; width: 280px; border-radius: 8px; text-align: center; }';
    content += '.tag { font-family: monospace; font-size: 20px; font-weight: bold; margin-bottom: 5px; }';
    content += '.name { font-size: 14px; margin-bottom: 10px; }';
    content += 'img { width: 120px; height: 120px; }';
    content += '</style></head><body onload="window.print(); window.close();">';
    
    selectedAssetIds.forEach(id => {
      const asset = assets.find(a => a.id === id);
      if (asset) {
        const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(asset.qr_code || asset.asset_tag)}`;
        content += `
          <div class="label-card">
            <div class="tag">${asset.asset_tag}</div>
            <div class="name">${asset.name}</div>
            <img src="${qrSrc}" alt="QR" />
            <div style="font-size: 9px; margin-top: 8px; color: #555;">AssetFlow ERP Registry</div>
          </div>
        `;
      }
    });
    
    content += '</body></html>';
    printWindow.document.write(content);
    printWindow.document.close();
  };

  const loadAssets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/assets', {
        params: {
          q: searchQuery || undefined,
          category_id: selectedCat || undefined,
          status: selectedStatus || undefined
        }
      });
      setAssets(res.data);
    } catch (err) {
      console.error('Failed to load assets list:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await api.get('/api/org/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAssets();
    loadCategories();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedCat, selectedStatus]);

  const handleAssetClick = async (asset: Asset) => {
    setSelectedAsset(asset);
    setLoadingHistory(true);
    try {
      const res = await api.get(`/api/assets/${asset.id}/history`);
      setAssetHistory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleRegisterAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetName.trim() || !newAssetCat || !newAssetSerial.trim()) return;

    try {
      await api.post('/api/assets', {
        name: newAssetName,
        category_id: Number(newAssetCat),
        serial_number: newAssetSerial,
        acquisition_cost: Number(newAssetCost),
        condition: newAssetCondition,
        location: newAssetLocation,
        is_bookable: newAssetBookable,
        photo_url: newAssetPhoto || null
      });

      // Clear fields
      setNewAssetName('');
      setNewAssetCat('');
      setNewAssetSerial('');
      setNewAssetCost(0);
      setNewAssetCondition('Good');
      setNewAssetLocation('');
      setNewAssetBookable(false);
      setNewAssetPhoto('');
      setShowAddForm(false);
      
      loadAssets();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Registration failed');
    }
  };

  const handleDeleteAsset = async (id: number) => {
    if (!confirm('Are you sure you want to retire this physical asset? This action is irreversible.')) return;
    try {
      await api.delete(`/api/assets/${id}`);
      setSelectedAsset(null);
      loadAssets();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      alert(e.response?.data?.detail || 'Failed to retire asset');
    }
  };

  return (
    <div className="space-y-6 font-body text-xs text-slate-400 relative">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display text-white tracking-tight">Assets & Resource Inventory</h1>
          <p className="text-[10px] text-slate-500 font-mono">Total tracked items: {assets.length}</p>
        </div>
        {isManagerOrAdmin && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-full px-4 py-2 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            Register Asset
          </button>
        )}
      </div>

      {/* Filter and Search Drawer / Panel */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-[#12151C] border border-white/5 rounded-2xl p-4 shadow-md">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by tag, name, serial or location..."
            className="w-full bg-[#0B0D12] border border-white/5 rounded-full pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-emerald-500/40"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          
          <select 
            value={selectedCat} 
            onChange={(e) => setSelectedCat(e.target.value)}
            className="bg-[#0B0D12] border border-white/5 rounded-full px-3 py-1.5 text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select 
            value={selectedStatus} 
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-[#0B0D12] border border-white/5 rounded-full px-3 py-1.5 text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Allocated">Allocated</option>
            <option value="Reserved">Reserved</option>
            <option value="Under Maintenance">Under Maintenance</option>
            <option value="Lost">Lost</option>
            <option value="Retired">Retired</option>
            <option value="Disposed">Disposed</option>
          </select>
        </div>

      </div>

      {/* Grid listing assets */}
      {loading ? (
        <div className="py-20 text-center font-mono animate-pulse">Scanning catalog...</div>
      ) : (
        <div className="bg-[#12151C] border border-white/5 rounded-2xl p-5 shadow-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase font-mono pb-2">
                <th className="py-2 pl-2 w-8">
                  <input 
                    type="checkbox" 
                    checked={selectedAssetIds.length === assets.length && assets.length > 0} 
                    onChange={toggleSelectAll} 
                    className="rounded border-white/10 bg-[#0B0D12] text-emerald-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                </th>
                <th className="py-2 font-normal">Asset Tag</th>
                <th className="py-2 font-normal">Details</th>
                <th className="py-2 font-normal">Category</th>
                <th className="py-2 font-normal">Current Status</th>
                <th className="py-2 font-normal">Location</th>
                <th className="py-2 font-normal text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {assets.map((asset) => (
                <tr 
                  key={asset.id} 
                  onClick={() => handleAssetClick(asset)}
                  className="hover:bg-white/[0.01] transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 pl-2" onClick={(e) => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      checked={selectedAssetIds.includes(asset.id)} 
                      onChange={() => toggleSelectAsset(asset.id)} 
                      className="rounded border-white/10 bg-[#0B0D12] text-emerald-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 font-mono font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
                    {asset.asset_tag}
                  </td>
                  <td className="py-3.5">
                    <div>
                      <span className="font-semibold text-slate-200 block text-xs">{asset.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono">SN: {asset.serial_number}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-xs text-slate-400">
                    {asset.category_name}
                  </td>
                  <td className="py-3.5">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono border ${
                      asset.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      asset.status === 'Allocated' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      asset.status === 'Reserved' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      asset.status === 'Under Maintenance' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {asset.status}
                    </span>
                  </td>
                  <td className="py-3.5 font-mono text-xs text-slate-400">
                    {asset.location}
                  </td>
                  <td className="py-3.5 text-right">
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all inline-block" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Floating Bulk Operations Bar */}
      {selectedAssetIds.length > 0 && isManagerOrAdmin && (
        <div className="mt-4 bg-[#12151C] border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-4 animate-slideUp">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-[10px] font-mono">
              {selectedAssetIds.length}
            </span>
            <span className="font-semibold text-slate-200 text-xs">Assets Selected for Batch Action</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Condition selection */}
            <select
              value={bulkCondition}
              onChange={(e) => setBulkCondition(e.target.value)}
              className="bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-1.5 text-slate-300 text-xs focus:outline-none"
            >
              <option value="">Update Condition...</option>
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
            </select>

            {/* Status selection */}
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-1.5 text-slate-300 text-xs focus:outline-none"
            >
              <option value="">Update Status...</option>
              <option value="Available">Available</option>
              <option value="Under Maintenance">Under Maintenance</option>
              <option value="Retired">Retired</option>
            </select>

            {/* Location Input */}
            <input
              type="text"
              value={bulkLocation}
              onChange={(e) => setBulkLocation(e.target.value)}
              placeholder="Update Location..."
              className="bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-1.5 text-slate-200 text-xs focus:outline-none placeholder-slate-600 max-w-[140px]"
            />

            <button
              onClick={handleBulkPrint}
              className="px-3.5 py-1.5 bg-[#12151C] hover:bg-white/[0.03] border border-white/10 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Print Labels ({selectedAssetIds.length})
            </button>

            <button
              onClick={handleBulkUpdate}
              disabled={updatingBulk || (!bulkCondition && !bulkStatus && !bulkLocation)}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs cursor-pointer disabled:opacity-40"
            >
              Apply Batch Updates
            </button>

            <button
              onClick={() => setSelectedAssetIds([])}
              className="text-slate-500 hover:text-white text-xs font-semibold px-2 cursor-pointer"
            >
              Cancel
            </button>

          </div>
        </div>
      )}

      {/* Right Drawer Slide-over detailing logs */}
      {selectedAsset && (
        <div className="fixed inset-y-0 right-0 w-96 bg-[#12151C] border-l border-white/10 z-50 shadow-2xl p-6 flex flex-col justify-between animate-slideLeft">
          
          <div className="space-y-6 overflow-y-auto max-h-[85vh] pr-1">
            {/* Drawer Header */}
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <div>
                <span className="text-[10px] font-bold text-slate-500 font-mono block">#Asset Details</span>
                <h2 className="text-sm font-bold text-white font-display mt-0.5">{selectedAsset.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedAsset(null)}
                className="w-7 h-7 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AssetProfileTabs assetId={selectedAsset.id} />
          </div>

          {/* Drawer footer options (Retire asset) */}
          {isManagerOrAdmin && selectedAsset.status !== 'Retired' && (
            <div className="border-t border-white/5 pt-4">
              <button 
                onClick={() => handleDeleteAsset(selectedAsset.id)}
                className="w-full flex items-center justify-center gap-2 py-2 border border-red-500/20 hover:border-red-500/50 bg-red-950/10 hover:bg-red-900/10 text-red-400 font-bold rounded-xl transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Retire & Dispose Asset
              </button>
            </div>
          )}

        </div>
      )}

      {/* Slide Modal Add Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-[#0B0D12]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12151C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-slate-200 font-display flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                Register Physical Asset
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="w-7 h-7 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterAsset} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Asset Name</label>
                <input 
                  type="text" 
                  value={newAssetName}
                  onChange={(e) => setNewAssetName(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                  placeholder="e.g. MacBook Pro M3"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Category</label>
                  <select 
                    value={newAssetCat}
                    onChange={(e) => setNewAssetCat(e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                    required
                  >
                    <option value="">Choose category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Serial Number</label>
                  <input 
                    type="text" 
                    value={newAssetSerial}
                    onChange={(e) => setNewAssetSerial(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                    placeholder="e.g. SN-55239"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Acquisition Cost ($)</label>
                  <input 
                    type="number" 
                    value={newAssetCost || ''}
                    onChange={(e) => setNewAssetCost(Number(e.target.value))}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                    placeholder="e.g. 1500"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Registered Condition</label>
                  <select 
                    value={newAssetCondition}
                    onChange={(e) => setNewAssetCondition(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Installation Location</label>
                <input 
                  type="text" 
                  value={newAssetLocation}
                  onChange={(e) => setNewAssetLocation(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 rounded-xl px-3 py-2 text-slate-200 focus:outline-none" 
                  placeholder="e.g. HQ Floor 3, Room A"
                  required
                />
              </div>

              <div className="flex justify-between items-center p-3 bg-white/[0.01] border border-white/5 rounded-xl">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-slate-200 block">Register as Bookable Resource</span>
                  <span className="text-[9px] text-slate-500 font-mono">Allows employees to schedule reservations on calendar grids.</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={newAssetBookable}
                  onChange={(e) => setNewAssetBookable(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="flex gap-2 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl text-slate-400">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] leading-relaxed">
                  <strong>Tag Assignment:</strong> Asset tags are generated incrementally by the database (e.g. <code>AF-0005</code>) to prevent serial tag collisions.
                </p>
              </div>

              <button type="submit" className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer text-xs">
                Complete Registration
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
