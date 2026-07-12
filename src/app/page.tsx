'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Shield, AlertCircle, CheckCircle } from 'lucide-react';
import api from '@/lib/api';

// Import views
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import DashboardOverview from '@/components/DashboardOverview';
import OrganizationSetup from '@/components/OrganizationSetup';
import AssetDirectory from '@/components/AssetDirectory';
import AllocationTransfers from '@/components/AllocationTransfers';
import ResourceBooking from '@/components/ResourceBooking';
import MaintenanceKanban from '@/components/MaintenanceKanban';
import AssetAudits from '@/components/AssetAudits';
import ReportsDashboard from '@/components/ReportsDashboard';
import NotificationCenter from '@/components/NotificationCenter';
import GlobalSearch from '@/components/GlobalSearch';
import QuickActionPanel from '@/components/QuickActionPanel';
import EnterpriseCalendar from '@/components/EnterpriseCalendar';

export default function Page() {
  const currentUser = useAppStore((state) => state.currentUser);
  const setCurrentUser = useAppStore((state) => state.setCurrentUser);
  const activeView = useAppStore((state) => state.activeView);
  const setActiveView = useAppStore((state) => state.setActiveView);
  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed);

  // Auth toggle
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setAuthLoading(true);

    try {
      if (isLogin) {
        // Login flow
        const res = await api.post('/api/auth/login-json', { email, password });
        const { access_token, refresh_token } = res.data;
        
        localStorage.setItem('accessToken', access_token);
        localStorage.setItem('refreshToken', refresh_token);

        // Fetch current user details
        const meRes = await api.get('/api/auth/me');
        const user = meRes.data;

        localStorage.setItem('currentUser', JSON.stringify(user));
        setCurrentUser(user);
      } else {
        // Signup flow
        await api.post('/api/auth/register', { name, email, password });
        setSuccessMsg('Account request submitted. Please sign in with your credentials.');
        setIsLogin(true);
        setName('');
        setPassword('');
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setErrorMsg(e.response?.data?.detail || 'Authentication failed. Please verify credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Render sub views
  const renderViewContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'org-setup':
        return <OrganizationSetup />;
      case 'assets':
        return <AssetDirectory />;
      case 'allocations':
        return <AllocationTransfers />;
      case 'bookings':
        return <ResourceBooking />;
      case 'calendar':
        return <EnterpriseCalendar />;
      case 'maintenance':
        return <MaintenanceKanban />;
      case 'audit':
        return <AssetAudits />;
      case 'reports':
        return <ReportsDashboard />;
      case 'notifications':
        return <NotificationCenter />;
      default:
        return <DashboardOverview />;
    }
  };

  // Unauthenticated: Login/Signup Card View
  if (!currentUser) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#0B0D12] text-xs relative overflow-hidden font-body px-4">
        
        {/* Abstract background gradient glow */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

        <div className="w-full max-w-sm rounded-3xl border border-white/8 bg-[#12151C]/40 p-7 backdrop-blur-xl shadow-2xl relative space-y-6">
          
          {/* Logo Branding Header */}
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-11 h-11 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-11 h-11" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="logo-grad-auth" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#3B82F6" />
                  </linearGradient>
                </defs>
                <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10c3.12 0 5.908-1.428 7.76-3.67M22 12c0-5.523-4.477-10-10-10-1.89 0-3.662.525-5.18 1.44" stroke="url(#logo-grad-auth)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M8 12a4 4 0 118 0 4 4 0 01-8 0z" fill="url(#logo-grad-auth)" />
              </svg>
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-white tracking-tight">AssetFlow</h2>
              <p className="text-[10px] text-slate-500 font-mono">Enterprise Resource Management System</p>
            </div>
          </div>

          {/* Form alerts */}
          {errorMsg && (
            <div className="flex gap-2 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form fields */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none" 
                  placeholder="e.g. John Doe"
                  required
                />
              </div>
            )}
            
            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-mono">Corporate Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none" 
                placeholder="email@company.com"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-mono">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0B0D12] border border-white/5 focus:border-emerald-500/40 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none" 
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                required
              />
            </div>

            {!isLogin && (
              <div className="flex gap-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl text-slate-500 leading-normal">
                <Shield className="w-5.5 h-5.5 text-emerald-400/80 flex-shrink-0 mt-0.5" />
                <p className="text-[9px]">
                  <strong>Employee-Only Accounts:</strong> Registering will create an Employee account. Administrative roles are assigned later by system administrators.
                </p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={authLoading}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 font-bold rounded-xl transition-all shadow-lg cursor-pointer text-xs disabled:opacity-50"
            >
              {authLoading ? 'Signing authenticating...' : isLogin ? 'Access System Shell' : 'Request Account Access'}
            </button>
          </form>

          {/* Form footer toggles */}
          <div className="text-center text-slate-500 font-medium">
            {isLogin ? (
              <span>Don&apos;t have access? <button onClick={() => { setIsLogin(false); setErrorMsg(null); }} className="text-emerald-400 hover:underline font-bold cursor-pointer">Register Account</button></span>
            ) : (
              <span>Already registered? <button onClick={() => { setIsLogin(true); setErrorMsg(null); }} className="text-emerald-400 hover:underline font-bold cursor-pointer">Sign In</button></span>
            )}
          </div>

        </div>
      </main>
    );
  }

  // Authenticated: Main Layout Shell View
  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-400 flex font-body">
      
      {/* Collapsible Left Sidebar */}
      <Sidebar />

      {/* Main Viewport Container */}
      <div 
        className="flex-grow min-h-screen flex flex-col transition-all duration-300 pb-16 md:pb-0" 
        style={{ marginLeft: sidebarCollapsed ? '80px' : '240px' }}
      >
        {/* Sticky top navigation */}
        <Navbar />

        {/* Dynamic page container view */}
        <main className="p-6 md:p-8 flex-grow animate-fadeIn">
          {renderViewContent()}
        </main>
      </div>

      {/* Mobile Responsive Bottom Tab Navigation bar (< 768px viewport) */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-[#12151C] border-t border-white/5 z-50 flex md:hidden items-center justify-around px-2 pb-1">
        <button 
          onClick={() => setActiveView('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[9px] font-semibold ${activeView === 'dashboard' ? 'text-emerald-400' : 'text-slate-500'}`}
        >
          <span className="text-lg">📊</span>
          <span>Dashboard</span>
        </button>
        <button 
          onClick={() => setActiveView('assets')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[9px] font-semibold ${activeView === 'assets' ? 'text-emerald-400' : 'text-slate-500'}`}
        >
          <span className="text-lg">📦</span>
          <span>Assets</span>
        </button>
        <button 
          onClick={() => setActiveView('bookings')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[9px] font-semibold ${activeView === 'bookings' ? 'text-emerald-400' : 'text-slate-500'}`}
        >
          <span className="text-lg">📅</span>
          <span>Bookings</span>
        </button>
        <button 
          onClick={() => setActiveView('maintenance')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[9px] font-semibold ${activeView === 'maintenance' ? 'text-emerald-400' : 'text-slate-500'}`}
        >
          <span className="text-lg">🛠️</span>
          <span>Maintenance</span>
        </button>
        <button 
          onClick={() => setActiveView('audit')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-[9px] font-semibold ${activeView === 'audit' ? 'text-emerald-400' : 'text-slate-500'}`}
        >
          <span className="text-lg">📋</span>
          <span>Audits</span>
        </button>
      </div>

      <GlobalSearch />
      <QuickActionPanel />

    </div>
  );
}
