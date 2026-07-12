'use client';

import React, { useState, useEffect } from 'react';
import { 
  History, 
  QrCode, 
  FileText, 
  Upload, 
  Activity, 
  Download,
  Printer,
  Sparkles
} from 'lucide-react';
import api from '@/lib/api';
import { Asset, AssetHistory, AssetAttachment } from '@/lib/types';

interface TabsProps {
  assetId: number;
}

export default function AssetProfileTabs({ assetId }: TabsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'health' | 'qr' | 'attachments'>('overview');
  const [profile, setProfile] = useState<{ asset: Asset; timeline: AssetHistory[]; attachments: AssetAttachment[] } | null>(null);
  const [loading, setLoading] = useState(true);

  // File Upload State
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileType, setUploadFileType] = useState('Invoice');
  const [uploading, setUploading] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/assets/${assetId}/profile`);
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assetId]);

  const handleFileUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName.trim()) return;

    setUploading(true);
    try {
      // Simulate file upload by sending a mock file URL to our attachments API
      const simulatedUrl = `https://res.cloudinary.com/demo/image/upload/v123456/${encodeURIComponent(uploadFileName.replace(/\s+/g, '_'))}`;
      await api.post(`/api/assets/${assetId}/attachments`, {
        file_name: uploadFileName,
        file_url: simulatedUrl,
        file_type: uploadFileType
      });

      setUploadFileName('');
      fetchProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (loading || !profile) {
    return <div className="py-8 text-center font-mono text-xs text-slate-500 animate-pulse">Syncing asset profile...</div>;
  }

  const { asset, timeline, attachments } = profile;

  // Calculate warranty remaining days
  let warrantyDaysLeft = 0;
  let warrantyStatus = 'Expired';
  let warrantyColor = 'text-red-400';

  if (asset.warranty_end) {
    const end = new Date(asset.warranty_end);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    warrantyDaysLeft = Math.ceil(diff / (1000 * 3600 * 24));
    
    if (warrantyDaysLeft > 30) {
      warrantyStatus = 'Active';
      warrantyColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    } else if (warrantyDaysLeft > 0) {
      warrantyStatus = 'Expiring Soon';
      warrantyColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    } else {
      warrantyStatus = 'Expired';
      warrantyColor = 'text-red-400 bg-red-500/10 border-red-500/20';
    }
  }

  // Determine health color band
  let healthText = 'Replacement Recommended';
  let healthColor = 'text-red-400';
  let healthProgressColor = 'stroke-red-500';

  if ((asset.health_score ?? 0) >= 95) {
    healthText = 'Excellent';
    healthColor = 'text-emerald-400';
    healthProgressColor = 'stroke-emerald-500';
  } else if ((asset.health_score ?? 0) >= 70) {
    healthText = 'Healthy';
    healthColor = 'text-blue-400';
    healthProgressColor = 'stroke-blue-500';
  } else if ((asset.health_score ?? 0) >= 50) {
    healthText = 'Needs Monitoring';
    healthColor = 'text-amber-400';
    healthProgressColor = 'stroke-amber-500';
  }

  // Print Label Handler
  const handlePrintLabel = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(asset.qr_code || asset.asset_tag)}`;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Asset Label - ${asset.asset_tag}</title>
          <style>
            body { font-family: sans-serif; text-align: center; padding: 20px; }
            .label-card { border: 2px solid #000; padding: 15px; width: 280px; margin: auto; border-radius: 8px; }
            .tag { font-family: monospace; font-size: 20px; font-weight: bold; margin-bottom: 5px; }
            .name { font-size: 14px; margin-bottom: 10px; }
            img { width: 120px; height: 120px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="label-card">
            <div class="tag">${asset.asset_tag}</div>
            <div class="name">${asset.name}</div>
            <img src="${qrSrc}" alt="QR" />
            <div style="font-size: 9px; margin-top: 8px; color: #555;">AssetFlow ERP Registry</div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(asset.qr_code || asset.asset_tag)}`;

  return (
    <div className="space-y-4 font-body text-xs text-slate-400">
      
      {/* Dynamic Tab Selectors */}
      <div className="flex border-b border-white/5 gap-3.5 pb-1">
        {[
          { id: 'overview', name: 'Overview', icon: FileText },
          { id: 'timeline', name: 'Timeline', icon: History },
          { id: 'health', name: 'Health Score', icon: Activity },
          { id: 'qr', name: 'QR Label', icon: QrCode },
          { id: 'attachments', name: 'Files', icon: Upload }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as 'overview' | 'timeline' | 'health' | 'qr' | 'attachments')}
              className={`flex items-center gap-1.5 pb-2 border-b-2 font-medium cursor-pointer transition-all ${
                activeTab === t.id 
                  ? 'border-emerald-500 text-slate-200' 
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.name}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="py-2 min-h-[220px]">
        
        {/* Tab 1: Overview & Warranty */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Asset specifications */}
            <div className="bg-[#0B0D12] border border-white/5 rounded-xl p-4 space-y-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Hardware Details</span>
              <div className="grid grid-cols-2 gap-y-2 font-mono">
                <div>
                  <span className="text-slate-500 block">Manufacturer</span>
                  <span className="text-slate-300">{asset.manufacturer || 'Not Specified'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Vendor</span>
                  <span className="text-slate-300">{asset.vendor || 'Not Specified'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Serial Number</span>
                  <span className="text-slate-300">{asset.serial_number || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Purchase Cost</span>
                  <span className="text-slate-300">${asset.acquisition_cost?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>

            {/* Warranty specifications */}
            <div className="bg-[#0B0D12] border border-white/5 rounded-xl p-4 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Warranty Protection</span>
                <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider font-mono border ${warrantyColor}`}>
                  {warrantyStatus}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-2 font-mono">
                <div>
                  <span className="text-slate-500 block">Coverage End</span>
                  <span className="text-slate-300">{asset.warranty_end ? new Date(asset.warranty_end).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Countdown</span>
                  <span className="text-slate-300 font-bold">{warrantyDaysLeft > 0 ? `${warrantyDaysLeft} Days Remaining` : 'Expired'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Service Partner</span>
                  <span className="text-slate-300">{asset.service_provider || 'Not Bound'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">AMC Details</span>
                  <span className="text-slate-300 truncate block max-w-[120px]" title={asset.amc_details || ''}>
                    {asset.amc_details || 'None'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Chronological Timeline Logs */}
        {activeTab === 'timeline' && (
          <div className="bg-[#0B0D12] border border-white/5 rounded-xl p-4 space-y-4 max-h-[300px] overflow-y-auto">
            {timeline.length === 0 ? (
              <div className="py-8 text-center text-slate-500 italic">No timeline logs recorded</div>
            ) : (
              <div className="relative border-l border-white/5 pl-4 ml-2 space-y-4 py-2">
                {timeline.map((item) => (
                  <div key={item.id} className="relative">
                    {/* Event Dot */}
                    <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-emerald-500 border-2 border-[#0B0D12]" />
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200 text-xs">{item.event_type}</span>
                        <span className="text-[9px] text-slate-500 font-mono">{new Date(item.timestamp).toLocaleString()}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono block">Actor: <strong>{item.actor_name}</strong> &bull; Location: {item.location || 'HQ'}</span>
                      {item.comments && <p className="text-[10px] text-slate-400 bg-white/[0.01] p-1.5 rounded-lg border border-white/5 mt-1">{item.comments}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Health Score Analysis */}
        {activeTab === 'health' && (
          <div className="bg-[#0B0D12] border border-white/5 rounded-xl p-4 space-y-4">
            
            <div className="flex flex-col md:flex-row items-center gap-6 justify-around">
              
              {/* Circular Health Gauge */}
              <div className="relative flex items-center justify-center w-28 h-28">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="48" className="stroke-white/[0.03]" strokeWidth="8" fill="transparent" />
                  <circle 
                    cx="56" 
                    cy="56" 
                    r="48" 
                    className={healthProgressColor} 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={301.6}
                    strokeDashoffset={301.6 - (301.6 * (asset.health_score ?? 0)) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-bold font-mono text-slate-200">{asset.health_score ?? 0}</span>
                  <span className="text-[8px] text-slate-500 uppercase tracking-widest font-mono font-bold">Health</span>
                </div>
              </div>

              {/* Score diagnostics */}
              <div className="space-y-2 text-left md:max-w-xs">
                <h4 className="font-bold text-slate-200 font-display flex items-center gap-1.5">
                  Status: 
                  <span className={`capitalize ${healthColor}`}>{healthText}</span>
                </h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Calculation factors age, warranty countdown, audit findings, and maintenance ticket frequency dynamically.
                </p>
                <div className="flex gap-1.5 items-start p-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
                  <Sparkles className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[9px] text-slate-400 leading-relaxed">
                    <strong>AI Recommendation:</strong> 
                    {(asset.health_score ?? 0) >= 95 ? " No maintenance actions required. Current health satisfies SLA guidelines." : 
                     (asset.health_score ?? 0) >= 70 ? " Health scores are optimal. Schedule a standard hardware diagnostics test." : 
                     " Urgent replacement recommended to avoid business workflow disruptions."}
                  </p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Tab 4: QR Code label downloads & Print */}
        {activeTab === 'qr' && (
          <div className="bg-[#0B0D12] border border-white/5 rounded-xl p-4 flex flex-col items-center gap-4">
            
            <div className="p-3 bg-white border-4 border-slate-900 rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={qrImageUrl}
                alt="Asset QR Label" 
                className="w-32 h-32"
              />
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => window.open(qrImageUrl, '_blank')}
                className="flex items-center gap-1 bg-[#12151C] hover:bg-white/[0.03] border border-white/5 px-3 py-1.5 rounded-lg text-slate-200 font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                Download PNG
              </button>
              <button 
                onClick={handlePrintLabel}
                className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-3.5 py-1.5 rounded-lg font-bold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Label
              </button>
            </div>
            
            <span className="text-[9px] text-slate-600 font-mono">Generates a standard ISO QR label for inventory scanning</span>

          </div>
        )}

        {/* Tab 5: Document attachments list & Uploader */}
        {activeTab === 'attachments' && (
          <div className="space-y-4">
            
            {/* Uploader Form */}
            <form onSubmit={handleFileUploadSubmit} className="flex gap-2 bg-[#0B0D12] border border-white/5 p-3 rounded-xl">
              <input 
                type="text" 
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                placeholder="Attach invoice / registration manual name..."
                className="flex-grow bg-transparent focus:outline-none placeholder-slate-600 text-slate-200"
                required
              />
              <select 
                value={uploadFileType}
                onChange={(e) => setUploadFileType(e.target.value)}
                className="bg-[#12151C] border border-white/5 rounded px-2 text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="Invoice">Invoice</option>
                <option value="Warranty">Warranty Doc</option>
                <option value="Certificate">Certificate</option>
                <option value="Manual">Manual</option>
              </select>
              <button 
                type="submit"
                disabled={uploading}
                className="px-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                Attach
              </button>
            </form>

            {/* List of files */}
            <div className="bg-[#0B0D12] border border-white/5 rounded-xl p-4 space-y-2 max-h-[160px] overflow-y-auto">
              {attachments.length === 0 ? (
                <div className="py-6 text-center text-slate-600 italic">No file attachments linked</div>
              ) : (
                attachments.map(att => (
                  <div key={att.id} className="flex justify-between items-center p-2 bg-white/[0.01] border border-white/5 rounded-lg hover:border-slate-800 transition-all">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <div>
                        <span className="font-semibold text-slate-300 block">{att.file_name}</span>
                        <span className="text-[9px] text-slate-500 font-mono">{att.file_type} &bull; uploaded {new Date(att.uploaded_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => window.open(att.file_url, '_blank')}
                      className="px-2 py-1 bg-white/[0.02] border border-white/5 hover:border-slate-500 rounded text-[9px] font-mono hover:text-white cursor-pointer"
                    >
                      Download
                    </button>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
