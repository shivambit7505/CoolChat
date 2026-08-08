import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, Lock, Smartphone, Fingerprint, Bell, Clock, Database, KeyRound, CheckCircle2 } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export const SecurityCenterScreen: React.FC<Props> = ({ onBack }) => {
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [appLock, setAppLock] = useState(true);
  const [biometric, setBiometric] = useState(true);
  const [disappearingChat, setDisappearingChat] = useState(true);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-20 max-w-2xl mx-auto w-full select-none">
      {/* Top Header */}
      <header className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            🔐 Security Center
          </h1>
          <p className="text-xs text-slate-400">Cryptographic Identity & Protection Status</p>
        </div>
      </header>

      {/* Security Status Checklist */}
      <div className="glass-panel rounded-3xl p-5 border border-emerald-500/30 bg-emerald-500/5 mb-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
          <ShieldCheck className="w-5 h-5" />
          SecureX Security Status: Fully Protected
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            Phone Verified
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            Device Protected
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            Encryption Enabled
          </div>
        </div>
      </div>

      {/* Devices Section */}
      <div className="space-y-3 mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Your Devices</h2>
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold text-white">Android Phone</h4>
                <p className="text-xs text-emerald-400 font-mono">🟢 Active now</p>
              </div>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">Current Device</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-cyan-400" />
              <div>
                <h4 className="text-sm font-bold text-white">Windows Desktop PC</h4>
                <p className="text-xs text-slate-400 font-mono">Active 2h ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Switches */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Protection Controls</h2>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="text-sm font-bold text-white">Login Alerts</h4>
                <p className="text-xs text-slate-400">Get notified when new device registers</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={loginAlerts}
              onChange={(e) => setLoginAlerts(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold text-white">App Lock</h4>
                <p className="text-xs text-slate-400">Require PIN/Passcode to open SecureX</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={appLock}
              onChange={(e) => setAppLock(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
            <div className="flex items-center gap-3">
              <Fingerprint className="w-5 h-5 text-cyan-400" />
              <div>
                <h4 className="text-sm font-bold text-white">Biometric Unlock</h4>
                <p className="text-xs text-slate-400">Fingerprint / Face ID authentication</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={biometric}
              onChange={(e) => setBiometric(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-400" />
              <div>
                <h4 className="text-sm font-bold text-white">Disappearing Chat Default</h4>
                <p className="text-xs text-slate-400">Auto-purge messages after selected TTL</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={disappearingChat}
              onChange={(e) => setDisappearingChat(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
