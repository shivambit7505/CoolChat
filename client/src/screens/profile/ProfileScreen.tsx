import React from 'react';
import { User, ShieldCheck, Lock, Smartphone, Eye, LogOut, ChevronRight, Edit3 } from 'lucide-react';

interface Props {
  user: any;
  onOpenSecurity: () => void;
  onOpenPrivacy: () => void;
  onOpenDevices: () => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<Props> = ({ user, onOpenSecurity, onOpenPrivacy, onOpenDevices, onLogout }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 max-w-2xl mx-auto w-full select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <span className="text-xs text-emerald-400 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
          Active Device Identity
        </span>
      </div>

      {/* User Info Card */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800/80 mb-6 flex flex-col items-center text-center relative overflow-hidden">
        <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-emerald-400 to-cyan-500 glow-emerald mb-4">
          <img
            src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'}
            alt={user.displayName}
            className="w-full h-full rounded-full object-cover border-4 border-slate-950"
          />
        </div>

        <h2 className="text-xl font-bold text-white flex items-center gap-1.5">
          {user.displayName || 'Shivam Kumar'}
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </h2>
        <p className="text-sm text-emerald-400 font-mono mt-0.5">@{user.username || 'shivam'}</p>
        <p className="text-xs text-slate-400 mt-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
          Status: {user.bio || 'Building SecureX 🔐'}
        </p>
      </div>

      {/* Settings Options */}
      <div className="space-y-3">
        <button
          onClick={onOpenSecurity}
          className="w-full glass-card rounded-2xl p-4 flex items-center justify-between border border-slate-800/60 hover:bg-slate-800/80 transition-all text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Security Center</h3>
              <p className="text-xs text-slate-400">Identity keys, app lock & login alerts</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>

        <button
          onClick={onOpenPrivacy}
          className="w-full glass-card rounded-2xl p-4 flex items-center justify-between border border-slate-800/60 hover:bg-slate-800/80 transition-all text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Privacy Controls</h3>
              <p className="text-xs text-slate-400">Last seen, receipts, typing & online status</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>

        <button
          onClick={onOpenDevices}
          className="w-full glass-card rounded-2xl p-4 flex items-center justify-between border border-slate-800/60 hover:bg-slate-800/80 transition-all text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Your Devices</h3>
              <p className="text-xs text-slate-400">Manage active sessions & remote logout</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>

        <button
          onClick={onLogout}
          className="w-full glass-card rounded-2xl p-4 flex items-center justify-between border border-rose-500/20 hover:bg-rose-500/10 transition-all text-left text-rose-400 mt-6"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Logout Account</h3>
              <p className="text-xs text-rose-300/70">Wipes session token from this device</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
